// TyCvič Smart Workout Brain: Recovery tracking, 45-55 min Structured Variety, Progressive Overload & 1-Tap Swap
window.TYCVIC_BRAIN = (() => {
  const ALL_MUSCLES = ['glutes', 'legs', 'back', 'chest', 'shoulders', 'arms', 'core'];

  function getExerciseById(id) {
    return (window.TYCVIC_EXERCISES || []).find((e) => e.id === id);
  }

  // Calculate freshness (0..100) for each muscle based on the last 5 days of workouts (Home + Gym combined)
  function computeMuscleFreshness(workouts) {
    const fatigue = {};
    ALL_MUSCLES.forEach((m) => (fatigue[m] = 0));
    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;

    (workouts || []).forEach((w) => {
      const ts = new Date(w.startedAt).getTime();
      const daysAgo = (now - ts) / DAY;
      if (daysAgo < 0 || daysAgo > 5) return;
      // Exponential recovery decay: yesterday ~75% fatigue, 2 days ago ~40%, 3 days ~18%, 4+ days ~5%
      const weightFactor = daysAgo < 1 ? 80 : daysAgo < 2 ? 48 : daysAgo < 3 ? 22 : 8;
      const intensityMult = w.energy === 'gentle' ? 0.6 : w.env === 'other' ? 0.35 : 1.0;

      const musclesSet = new Set(w.muscles || []);
      (w.exercises || []).forEach((exLog) => {
        const ex = getExerciseById(exLog.id);
        if (ex && ex.muscles) ex.muscles.forEach((m) => musclesSet.add(m));
      });

      musclesSet.forEach((m) => {
        if (m in fatigue) {
          fatigue[m] = Math.min(100, fatigue[m] + weightFactor * intensityMult);
        }
      });
    });

    const freshness = {};
    ALL_MUSCLES.forEach((m) => {
      freshness[m] = Math.max(0, Math.round(100 - fatigue[m]));
    });
    return freshness;
  }

  // Adaptive prediction engine when user picks "Neviem" for weekly goal or workout duration:
  // - Cold-start (0–2 workouts): evidence-based sustainable starter baseline from profile (gym vs home + equipment)
  // - Adaptive (3+ workouts): dynamically adjusts from actual weekly consistency, completed durations & feel ratings
  function computeAdaptiveRhythm(state) {
    const profile = state.profile || {};
    const workouts = state.workouts || [];
    const now = Date.now();
    const DAY = 86400000;
    const isColdStart = workouts.length < 3;

    // 1. Cold-start baseline (new user without history yet)
    const hasHomeGear = Array.isArray(profile.homeEquipment) && profile.homeEquipment.length > 0;
    let predictedWeeklyGoal = 3; // WHO/ACSM sustainable habit sweet spot with 48h recovery
    let predictedDuration = profile.gymEnabled ? 45 : (hasHomeGear ? 40 : 35);

    // 2. Once user has 3+ logged workouts, adapt smoothly from real history
    if (!isColdStart) {
      const recent28 = workouts.filter((w) => (now - new Date(w.startedAt).getTime()) <= 28 * DAY);
      if (recent28.length >= 2) {
        const weeksSpan = Math.max(1, Math.min(4, Math.ceil((now - Math.min(...recent28.map((w) => new Date(w.startedAt).getTime()))) / (7 * DAY))));
        const avgPerWeek = recent28.length / weeksSpan;
        if (avgPerWeek >= 4.4) predictedWeeklyGoal = 5;
        else if (avgPerWeek >= 3.4) predictedWeeklyGoal = 4;
        else if (avgPerWeek >= 2.2) predictedWeeklyGoal = 3;
        else predictedWeeklyGoal = 2;
      }

      const recentDurs = workouts.slice(0, 6).map((w) => Number(w.durationMin) || 0).filter((n) => n >= 15);
      if (recentDurs.length >= 2) {
        let avgDur = recentDurs.reduce((a, b) => a + b, 0) / recentDurs.length;
        const feels = workouts.slice(0, 3).flatMap((w) => (w.exercises || []).map((e) => e.feel)).filter(Boolean);
        const easyRatio = feels.length ? feels.filter((f) => f === 'easy').length / feels.length : 0;
        const hardRatio = feels.length ? feels.filter((f) => f === 'hard').length / feels.length : 0;
        if (easyRatio > 0.6) avgDur += 5;
        else if (hardRatio > 0.6) avgDur -= 5;
        predictedDuration = Math.max(30, Math.min(65, Math.round(avgDur / 5) * 5));
      }
    }

    return {
      weeklyGoal: profile.weeklyGoalAuto ? predictedWeeklyGoal : Number(profile.weeklyGoal || 3),
      targetDuration: profile.durationAuto ? predictedDuration : Number(profile.targetDuration || 50),
      predictedWeeklyGoal,
      predictedDuration,
      isColdStart,
      workoutsLogged: workouts.length,
      workoutsNeeded: Math.max(0, 3 - workouts.length)
    };
  }

  // Filter exercises available for current environment & user equipment profile
  function getAvailableExercises(state, env, opts = {}) {
    const profile = state.profile;
    const hiddenSet = new Set(state.hidden || []);
    const gymCardioList = Array.isArray(profile.gymCardioMachines) ? profile.gymCardioMachines : [];
    const userEq = new Set(
      env === 'gym'
        ? [...(profile.gymEquipment || ['gym_machines', 'cables', 'dumbbells']), ...gymCardioList, 'bodyweight']
        : [...(profile.homeEquipment || []), 'bodyweight'] // Empty homeEquipment automatically means bodyweight!
    );

    return (window.TYCVIC_EXERCISES || []).filter((ex) => {
      if (!opts.includeHidden && hiddenSet.has(ex.id)) return false;
      if (ex.env !== 'both' && ex.env !== env) return false;
      if (profile.preferNoJump && ex.lowImpact === false) return false;
      if (env === 'home' && !profile.includePilatesHome && ex.style === 'pilates') return false;
      const required = ex.equipment || ['bodyweight'];
      const hasGear = required.every((g) => {
        if (g === 'mat' && env === 'gym') return true;
        return userEq.has(g);
      }) || (required.includes('kettlebell') && userEq.has('dumbbells'));
      return hasGear;
    });
  }

  // Progressive overload advisor for a specific exercise based on logged history
  function getProgressionAdvice(ex, workouts, profile, lang = 'sk') {
    const history = [];
    (workouts || []).forEach((w) => {
      (w.exercises || []).forEach((item) => {
        if (item.id === ex.id && item.sets && item.sets.length) {
          const maxWeight = Math.max(...item.sets.map((s) => Number(s.weight) || 0));
          const avgReps = Math.round(item.sets.reduce((sum, s) => sum + (Number(s.reps) || 0), 0) / item.sets.length);
          history.push({
            date: w.startedAt,
            weight: maxWeight,
            reps: avgReps,
            setsCount: item.sets.length,
            feel: item.feel || 'ok'
          });
        }
      });
    });

    history.sort((a, b) => new Date(b.date) - new Date(a.date));
    const last = history[0];
    const maxHomeDb = Number(profile.homeDumbbellMax || 12);

    if (!last) {
      let startWeight = 0;
      if (ex.weighted) {
        const sw = (profile && profile.startingWeights) || {};
        const primaryMuscle = (ex.muscles && ex.muscles[0]) || 'legs';
        let baseFromProfile = null;
        if (primaryMuscle === 'legs' && sw.legs) baseFromProfile = Number(sw.legs);
        else if (primaryMuscle === 'glutes' && (sw.glutes || sw.legs)) baseFromProfile = Number(sw.glutes || sw.legs);
        else if (primaryMuscle === 'back' && sw.back) baseFromProfile = Number(sw.back);
        else if (primaryMuscle === 'chest' && sw.chest) baseFromProfile = Number(sw.chest);
        else if ((primaryMuscle === 'arms' || primaryMuscle === 'shoulders') && sw.arms) baseFromProfile = Number(sw.arms);
        else if (primaryMuscle === 'core' && sw.arms) baseFromProfile = Math.round(Number(sw.arms) * 0.8 * 2) / 2;

        if (baseFromProfile && baseFromProfile > 0) {
          // Smart scaling across all 873 exercises: machines/compound vs isolation
          const eq = ex.equipment || [];
          const isMachine = eq.includes('gym_machines') || eq.includes('cables');
          const isCompound = Boolean(ex.anchor) || (ex.muscles && ex.muscles.length >= 2);
          let mult = 1.0;
          if (isMachine && isCompound) mult = 1.5;
          else if (isMachine) mult = 1.15;
          else if (!isCompound && !eq.includes('barbell')) mult = 0.75;
          const rawW = Math.max(1, Math.round((baseFromProfile * mult) * 2) / 2);
          startWeight = ex.env === 'home' ? Math.min(rawW, maxHomeDb) : rawW;
        } else {
          startWeight = Math.min(ex.defaultWeight || 6, ex.env === 'home' ? Math.max(4, Math.min(ex.defaultWeight || 6, maxHomeDb)) : (ex.defaultWeight || 20));
        }
      }
      return {
        last: null,
        suggestedWeight: startWeight,
        suggestedReps: ex.defaultReps || null,
        suggestedSec: ex.durationSec || null,
        tip: lang === 'en'
          ? 'First time — focus on smooth control and mark how it feels at the end.'
          : 'Prvýkrát — sústreď sa na čistú techniku a na konci označ pocit.'
      };
    }

    const step = ex.weightStep || 2;
    let suggestedWeight = last.weight;
    let suggestedReps = last.reps || ex.defaultReps || 12;
    let suggestedSec = ex.durationSec || null;
    let tip = '';

    if (ex.weighted) {
      if (last.feel === 'easy') {
        suggestedWeight = Math.round((last.weight + step) * 2) / 2;
        if (ex.env === 'home' && suggestedWeight > maxHomeDb) {
          suggestedWeight = last.weight;
          suggestedReps = (last.reps || 12) + 2;
          tip = lang === 'en'
            ? `Last time ${last.weight} kg felt easy → add +2 reps or slow 3s tempo.`
            : `Minule ${last.weight} kg bolo ľahké → skús +2 opakovania alebo pomalšie tempo.`;
        } else {
          tip = lang === 'en'
            ? `Last time ${last.weight} kg felt easy → try ${suggestedWeight} kg today!`
            : `Minule ${last.weight} kg bolo ľahké → skús dnes ${suggestedWeight} kg!`;
        }
      } else if (last.feel === 'hard') {
        suggestedWeight = last.weight;
        tip = lang === 'en'
          ? `Last time ${last.weight} kg was challenging → keep ${last.weight} kg and nail clean form.`
          : `Minule ${last.weight} kg bolo ťažšie → nechaj ${last.weight} kg a upevni techniku.`;
      } else {
        // 'ok' -> check if 2x ok in a row for gentle nudge
        const prev = history[1];
        if (prev && prev.weight === last.weight && (prev.feel === 'ok' || prev.feel === 'easy')) {
          suggestedWeight = Math.round((last.weight + step) * 2) / 2;
          tip = lang === 'en'
            ? `Solid twice at ${last.weight} kg → ready to step up to ${suggestedWeight} kg.`
            : `2× stabilne na ${last.weight} kg → je čas na jemný posun na ${suggestedWeight} kg.`;
        } else {
          suggestedReps = Math.min((ex.defaultReps || 12) + 2, (last.reps || 12) + 1);
          tip = lang === 'en'
            ? `Keep ${last.weight} kg and aim for ${suggestedReps} controlled reps.`
            : `Drž ${last.weight} kg a skús ${suggestedReps} kontrolovaných opakovaní.`;
        }
      }
    } else if (ex.timed) {
      if (last.feel === 'easy') {
        suggestedSec = (ex.durationSec || 45) + 10;
        tip = lang === 'en'
          ? `Felt easy last time → extend to ${suggestedSec}s with steady breathing.`
          : `Minule bolo ľahké → predĺžime na ${suggestedSec} s s plynulým dychom.`;
      } else {
        tip = lang === 'en'
          ? `Keep ${suggestedSec}s and maximize mind-muscle control.`
          : `Drž ${suggestedSec} s a sústreď sa na pomalú kontrolu pohybu.`;
      }
    } else {
      if (last.feel === 'easy') {
        suggestedReps = (last.reps || ex.defaultReps || 12) + 2;
        tip = lang === 'en'
          ? `Last time felt easy → push to ${suggestedReps} reps or add a 1s pause.`
          : `Minule bolo ľahké → skús ${suggestedReps} opakovaní alebo 1 s výdrž v zábere.`;
      } else if (last.feel === 'hard') {
        tip = lang === 'en'
          ? `Repeat ${last.reps} reps with calm, controlled form.`
          : `Zopakuj ${last.reps} opakovaní v pokojnom, čistom tempe.`;
      } else {
        suggestedReps = (last.reps || ex.defaultReps || 12) + 1;
        tip = lang === 'en'
          ? `Great pace — aim for ${suggestedReps} clean reps today.`
          : `Skvelé tempo — dnes skús ${suggestedReps} čistých opakovaní.`;
      }
    }

    return { last, suggestedWeight, suggestedReps, suggestedSec, tip };
  }

  // Pick exercises smartly with favorites boost and variety jitter
  function pickScored(pool, count, opts = {}) {
    const { preferredMuscles = [], favorites = [], recentIds = new Set(), usedIds = new Set(), usedSwapGroups = new Set(), preferAnchor = false, preferStyle = null, seedOffset = 0 } = opts;
    const favSet = new Set(favorites);

    const candidates = pool
      .filter((ex) => !usedIds.has(ex.id))
      .map((ex, idx) => {
        let score = (ex.popularity || 50) * 0.45 + (ex.curated ? 28 : 0);
        const mHit = (ex.muscles || []).filter((m) => preferredMuscles.includes(m)).length;
        score += mHit * 9;
        if (favSet.has(ex.id)) score += 6;
        if (preferAnchor && ex.anchor) score += 12;
        if (preferStyle && ex.style === preferStyle) score += 7;
        if (!ex.anchor && recentIds.has(ex.id)) score -= 14;
        if (usedSwapGroups.has(ex.swapGroup)) score -= 18;
        score += ((idx * 7 + seedOffset * 13) % 11) * 0.9;
        return { ex, score };
      })
      .sort((a, b) => b.score - a.score);

    const picked = [];
    for (const item of candidates) {
      if (picked.length >= count) break;
      picked.push(item.ex);
      usedIds.add(item.ex.id);
      if (item.ex.swapGroup) usedSwapGroups.add(item.ex.swapGroup);
    }
    return picked;
  }

  // Scientific calorie calculator:
  // 1) With HR: Keytel et al. (2005) Journal of Sports Sciences formula
  // 2) Without HR: Mifflin-St Jeor BMR × Compendium of Physical Activities (MET)
  function estimateCalories(state, durationMin, opts = {}) {
    const dur = Math.max(1, Number(durationMin) || 30);
    const p = (state && state.profile) || {};
    const avgHr = opts.avgHr ? Number(opts.avgHr) : null;
    const energy = opts.energy || 'normal';
    const focus = opts.focus || 'full_burn';

    const bmList = Array.isArray(state && state.bodyMeasurements) ? state.bodyMeasurements : [];
    const latestBm = bmList.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).find((m) => m.weightKg);
    const weightKg = Number((latestBm && latestBm.weightKg) || p.weightKg || (p.gender === 'male' ? 78 : 62));
    const heightCm = Number(p.heightCm || (p.gender === 'male' ? 178 : 166));
    const age = Number(p.age || 32);
    const gender = p.gender || 'neutral';

    if (p.preciseCalories && avgHr && avgHr > 50) {
      const femalePerMin = (-20.4022 + 0.4472 * avgHr - 0.1263 * weightKg + 0.074 * age) / 4.184;
      const malePerMin = (-55.0969 + 0.6309 * avgHr + 0.1988 * weightKg + 0.2017 * age) / 4.184;
      const perMin = gender === 'female' ? femalePerMin : gender === 'male' ? malePerMin : (femalePerMin + malePerMin) / 2;
      return Math.max(Math.round(dur * 2.5), Math.round(Math.max(2, perMin) * dur));
    }

    if (p.preciseCalories) {
      const s = gender === 'female' ? -161 : gender === 'male' ? 5 : -78;
      const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + s;
      let met = 5.5;
      if (focus === 'pilates_strength') met = 3.8;
      else if (focus === 'cardio_burn') met = 7.2;
      else if (energy === 'gentle') met = 4.0;
      else if (energy === 'full') met = 6.6;
      return Math.max(30, Math.round((bmr / 1440) * met * dur));
    }

    const genderMult = gender === 'male' ? 1.15 : gender === 'female' ? 0.92 : 1.0;
    const kcalPerMin = (energy === 'full' ? 7.6 : energy === 'gentle' ? 5.1 : 6.6) * genderMult;
    return Math.round(dur * kcalPerMin);
  }

  // Generate a complete 45-55 min tailored workout
  function generateWorkout(state, env, energy = 'normal', seedOffset = 0, forcedFocus = null) {
    const profile = state.profile;
    const lang = state.settings.lang || 'sk';
    const freshness = computeMuscleFreshness(state.workouts);
    const available = getAvailableExercises(state, env);

    const lowerFresh = (freshness.glutes + freshness.legs) / 2;
    const upperFresh = (freshness.back + freshness.chest + freshness.shoulders + freshness.arms) / 2;

    // Choose focus based on freshest muscle groups (or forced focus for curated plans)
    let focus = forcedFocus;
    if (!focus) {
      const options = [];
      if (lowerFresh >= upperFresh + 8) options.push('lower_burn', 'full_burn', 'upper_core');
      else if (upperFresh >= lowerFresh + 8) options.push('upper_core', 'full_burn', 'lower_burn');
      else options.push('full_burn', 'lower_burn', 'upper_core');
      if (env === 'home' && profile.includePilatesHome) options.push('pilates_strength');
      focus = options[seedOffset % options.length];
    }

    const focusMeta = {
      lower_burn: {
        muscles: ['glutes', 'legs', 'core'],
        title: {
          sk: env === 'gym' ? 'Fitko: Zadok, nohy a dynamika' : 'Doma: Zadok, nohy a spaľovanie',
          en: env === 'gym' ? 'Gym: Glutes, Legs & Dynamic Burn' : 'Home: Glutes, Legs & Burn Flow'
        },
        subtitle: {
          sk: 'Základné silové cviky a pestrý doplnkový blok.',
          en: 'Anchor strength lifts paired with lively accessories.'
        }
      },
      upper_core: {
        muscles: ['back', 'shoulders', 'chest', 'arms', 'core'],
        title: {
          sk: env === 'gym' ? 'Fitko: Chrbát, paže a stred tela' : 'Doma: Chrbát, paže, stred tela a pilates',
          en: env === 'gym' ? 'Gym: Sculpted Back, Arms & Core' : 'Home: Back, Arms, Core & Pilates'
        },
        subtitle: {
          sk: 'Držanie tela, pevné paže a stred tela.',
          en: 'Posture, toned arms, and deep core.'
        }
      },
      full_burn: {
        muscles: ['glutes', 'legs', 'back', 'shoulders', 'core'],
        title: {
          sk: env === 'gym' ? 'Fitko: Celé telo — sila a spaľovanie' : 'Doma: Celé telo — sila a spaľovanie',
          en: env === 'gym' ? 'Gym: Full Body — Strength & Burn' : 'Home: Full Body — Functional Burn'
        },
        subtitle: {
          sk: 'Vyvážená kombinácia spodku, vrchu a stredu tela.',
          en: 'Balanced lower, upper, and core combo.'
        }
      },
      pilates_strength: {
        muscles: ['core', 'glutes', 'back', 'legs'],
        title: {
          sk: 'Doma: Pilates a posilňovanie stredu tela',
          en: 'Home: Pilates & Core Strength'
        },
        subtitle: {
          sk: 'Pilates na podložke v spojení s jednoručkami, expandermi a posilňovacím kolieskom.',
          en: 'Controlled mat Pilates blended with dumbbells, resistance bands, and ab wheel.'
        }
      },
      cardio_burn: {
        muscles: ['legs', 'glutes', 'core', 'shoulders'],
        title: {
          sk: env === 'gym' ? 'Fitko: Spaľovanie a kondícia' : 'Doma: Spaľovanie a kondícia',
          en: env === 'gym' ? 'Gym: Cardio & Metabolic Burn' : 'Home: Cardio & Metabolic Burn'
        },
        subtitle: {
          sk: 'Dynamické intervaly a kondičné bloky pre vysoký výdaj energie.',
          en: 'Dynamic intervals and conditioning blocks for high calorie burn.'
        }
      }
    };

    const meta = focusMeta[focus] || focusMeta.full_burn;
    const recentIds = new Set();
    (state.workouts || []).slice(0, 2).forEach((w) => (w.exercises || []).forEach((e) => recentIds.add(e.id)));

    const usedIds = new Set();
    const usedSwapGroups = new Set();

    const adaptive = computeAdaptiveRhythm(state);
    const targetMin = adaptive.targetDuration;
    const hasGymCardio = Array.isArray(profile.gymCardioMachines) && profile.gymCardioMachines.length > 0;
    const mainCount = targetMin <= 35 ? 4 : targetMin >= 60 ? 7 : 6;
    const warmPool = available.filter((e) => e.phase === 'warmup');
    const mainPool = available.filter((e) => e.phase === 'main');
    const finPool = available.filter((e) => e.phase === 'finisher');
    const coolPool = available.filter((e) => e.phase === 'cooldown');

    // RAMP Warm-up (Raise, Activate, Mobilize, Potentiate): 2-3 targeted drills
    const warmups = pickScored(warmPool, env === 'gym' && hasGymCardio ? 2 : 3, {
      preferredMuscles: meta.muscles,
      favorites: state.favorites,
      usedIds,
      usedSwapGroups,
      seedOffset
    });

    // ACSM/NSCA Order: 1) Heavy multi-joint anchor lifts first (while CNS is fresh)
    const anchorCount = focus === 'pilates_strength' || focus === 'cardio_burn' ? 2 : 3;
    const anchors = pickScored(mainPool, anchorCount, {
      preferredMuscles: meta.muscles,
      favorites: state.favorites,
      recentIds,
      usedIds,
      usedSwapGroups,
      preferAnchor: true,
      preferStyle: focus === 'pilates_strength' ? 'pilates' : (focus === 'cardio_burn' ? 'burn' : 'strength'),
      seedOffset
    });

    // 2) Balanced accessories & unilateral/core work
    const accessories = pickScored(mainPool, Math.max(2, mainCount - anchors.length), {
      preferredMuscles: meta.muscles,
      favorites: state.favorites,
      recentIds,
      usedIds,
      usedSwapGroups,
      preferAnchor: false,
      preferStyle: focus === 'pilates_strength' ? 'pilates' : (energy === 'gentle' ? 'pilates' : 'burn'),
      seedOffset: seedOffset + 3
    });

    // 3) Optional metabolic / core finisher (skipped on gentle energy)
    const finishers = energy === 'gentle'
      ? []
      : pickScored(finPool, focus === 'cardio_burn' ? 2 : 1, {
          preferredMuscles: meta.muscles,
          favorites: state.favorites,
          recentIds,
          usedIds,
          usedSwapGroups,
          seedOffset
        });

    // 4) Targeted cool-down stretches matched specifically to muscles worked in this session
    const workedMuscles = Array.from(new Set([...anchors, ...accessories].flatMap((e) => e.muscles || meta.muscles)));
    const cooldowns = pickScored(coolPool, targetMin >= 50 ? 3 : 2, {
      preferredMuscles: workedMuscles.length ? workedMuscles : meta.muscles,
      favorites: state.favorites,
      usedIds,
      usedSwapGroups,
      seedOffset
    });

    const ordered = [...warmups, ...anchors, ...accessories, ...finishers, ...cooldowns];

    // Hydrate each exercise with progression recommendations & energy scaling
    const items = ordered.map((ex) => {
      const advice = getProgressionAdvice(ex, state.workouts, profile, lang);
      let setsCount = ex.defaultSets || 3;
      let restSec = ex.restSec || 50;
      let suggestedWeight = advice.suggestedWeight;

      if (energy === 'gentle') {
        if (ex.phase === 'main' && setsCount > 2) setsCount = Math.max(2, setsCount - 1);
        restSec = Math.round(restSec * 1.15);
        if (ex.weighted && suggestedWeight > 4) {
          suggestedWeight = Math.max(2, Math.round((suggestedWeight * 0.85) * 2) / 2);
        }
      } else if (energy === 'full' && ex.phase === 'main' && targetMin >= 50 && ex.anchor) {
        setsCount = Math.min(4, setsCount + 1);
      }

      const sets = [];
      for (let i = 0; i < setsCount; i++) {
        sets.push({
          weight: ex.weighted ? suggestedWeight : 0,
          reps: ex.timed ? 0 : (advice.suggestedReps || ex.defaultReps || 12),
          durationSec: ex.timed ? (advice.suggestedSec || ex.durationSec || 45) : 0,
          done: false
        });
      }

      return {
        ex,
        id: ex.id,
        phase: ex.phase,
        restSec,
        advice,
        sets,
        feel: null
      };
    });

    // Estimate realistic duration (minutes) and calories
    let estSec = 0;
    items.forEach((it) => {
      const perSetWork = it.ex.timed ? (it.sets[0]?.durationSec || 45) * (it.ex.perSide ? 1.6 : 1) : (it.ex.perSide ? 55 : 40);
      estSec += it.sets.length * (perSetWork + it.restSec) + 35; // +transition time
    });
    const estDurationMin = Math.max(25, Math.min(65, Math.round(estSec / 60)));
    const estCalories = estimateCalories(state, estDurationMin, { energy, focus });

    return {
      id: 'plan_' + Date.now(),
      focus,
      env,
      energy,
      title: meta.title,
      subtitle: meta.subtitle,
      muscles: meta.muscles,
      estDurationMin,
      estCalories,
      items
    };
  }

  // Instant 1-tap swap (general swap OR machine-busy replacement avoiding occupied equipment)
  function getSwapAlternatives(state, currentEx, env, excludeIds = [], opts = {}) {
    const exclude = new Set([currentEx.id, ...excludeIds]);
    const avoidEq = new Set((opts.avoidEquipment || []).filter((g) => g !== 'bodyweight' && g !== 'mat'));
    const available = getAvailableExercises(state, env).filter((e) => !exclude.has(e.id) && e.phase === currentEx.phase);

    return available
      .map((ex) => {
        let score = (ex.curated ? 12 : 0) + (ex.popularity || 50) * 0.1;
        if (ex.swapGroup && ex.swapGroup === currentEx.swapGroup) score += 22;
        const sharedMuscles = (ex.muscles || []).filter((m) => (currentEx.muscles || []).includes(m)).length;
        score += sharedMuscles * 7;
        if (ex.style === currentEx.style) score += 3;
        if (avoidEq.size > 0) {
          const usesBusyEq = (ex.equipment || []).some((g) => avoidEq.has(g));
          if (!usesBusyEq) score += 28; // Strongly prefer free alternatives (dumbbells / bodyweight / other gear)
          else score -= 18;
        }
        return { ex, score };
      })
      .filter((x) => x.score >= 8)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((x) => x.ex);
  }

  // Weekly streak & current week calculation (rest days NEVER break the streak!)
  function computeWeeklyStats(workouts, weeklyGoal = 3) {
    const goal = Math.max(1, Number(weeklyGoal || 3));
    const now = new Date();
    // Monday start of current week
    const getWeekStart = (date) => {
      const d = new Date(date);
      const day = (d.getDay() + 6) % 7; // Mon=0..Sun=6
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - day);
      return d;
    };

    const thisWeekStart = getWeekStart(now);
    const weekDaysActive = [false, false, false, false, false, false, false];
    const weekCounts = new Map();

    (workouts || []).forEach((w) => {
      const d = new Date(w.startedAt);
      const ws = getWeekStart(d);
      const key = ws.toISOString().slice(0, 10);
      weekCounts.set(key, (weekCounts.get(key) || 0) + 1);
      if (ws.getTime() === thisWeekStart.getTime()) {
        const idx = (d.getDay() + 6) % 7;
        weekDaysActive[idx] = true;
      }
    });

    const thisWeekKey = thisWeekStart.toISOString().slice(0, 10);
    const thisWeekCount = weekCounts.get(thisWeekKey) || 0;

    // Count consecutive weeks meeting weeklyGoal (starting from this week if met, else last week)
    let streakWeeks = 0;
    const cursor = new Date(thisWeekStart);
    if (thisWeekCount >= goal) {
      streakWeeks = 1;
      cursor.setDate(cursor.getDate() - 7);
    } else {
      cursor.setDate(cursor.getDate() - 7);
    }

    for (let i = 0; i < 104; i++) {
      const k = cursor.toISOString().slice(0, 10);
      if ((weekCounts.get(k) || 0) >= goal) {
        streakWeeks++;
        cursor.setDate(cursor.getDate() - 7);
      } else {
        break;
      }
    }

    // Best streak ever
    const sortedKeys = Array.from(weekCounts.keys()).sort();
    let longestWeeks = streakWeeks;
    let run = 0;
    let prevTs = null;
    sortedKeys.forEach((k) => {
      const ts = new Date(k).getTime();
      const met = (weekCounts.get(k) || 0) >= goal;
      if (met) {
        if (prevTs !== null && Math.round((ts - prevTs) / (7 * 86400000)) === 1) run++;
        else run = 1;
        if (run > longestWeeks) longestWeeks = run;
        prevTs = ts;
      } else {
        run = 0;
        prevTs = null;
      }
    });

    return {
      thisWeekCount,
      weeklyGoal: goal,
      weekDaysActive,
      streakWeeks,
      longestWeeks
    };
  }

  return {
    ALL_MUSCLES,
    getExerciseById,
    computeMuscleFreshness,
    computeAdaptiveRhythm,
    getAvailableExercises,
    getProgressionAdvice,
    generateWorkout,
    getSwapAlternatives,
    computeWeeklyStats,
    estimateCalories
  };
})();
