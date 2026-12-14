// TyCvič Smart Workout Brain: Recovery tracking, 45-55 min Structured Variety, Progressive Overload & 1-Tap Swap
window.TYCVIC_BRAIN = (() => {
  const ALL_MUSCLES = ['glutes', 'legs', 'back', 'chest', 'shoulders', 'arms', 'core'];

  function getExerciseById(id) {
    return window.TYCVIC_EXERCISES.find((e) => e.id === id);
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

  // Filter exercises available for current environment & user equipment profile
  function getAvailableExercises(state, env, opts = {}) {
    const profile = state.profile;
    const hiddenSet = new Set(state.hidden || []);
    const userEq = new Set(
      env === 'gym'
        ? [...(profile.gymEquipment || ['gym_machines', 'cables', 'dumbbells', 'bodyweight']), ...(profile.gymCardio ? ['cardio_machines'] : [])]
        : [...(profile.homeEquipment || ['mat', 'bodyweight']), 'bodyweight']
    );

    return window.TYCVIC_EXERCISES.filter((ex) => {
      if (!opts.includeHidden && hiddenSet.has(ex.id)) return false;
      if (ex.env !== 'both' && ex.env !== env) return false;
      if (profile.preferNoJump && ex.lowImpact === false) return false;
      if (env === 'home' && !profile.includePilatesHome && ex.style === 'pilates') return false;
      // Exercise is usable if user has at least one matching primary gear or all required gear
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
      const startWeight = ex.weighted ? Math.min(ex.defaultWeight || 6, ex.env === 'home' ? Math.max(4, Math.min(ex.defaultWeight || 6, maxHomeDb)) : (ex.defaultWeight || 20)) : 0;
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
        let score = 10;
        const mHit = (ex.muscles || []).filter((m) => preferredMuscles.includes(m)).length;
        score += mHit * 8;
        if (favSet.has(ex.id)) score += 4;
        if (preferAnchor && ex.anchor) score += 9;
        if (preferStyle && ex.style === preferStyle) score += 6;
        // Structured variety: anchors return readily, accessories rotate away if used recently
        if (!ex.anchor && recentIds.has(ex.id)) score -= 12;
        if (usedSwapGroups.has(ex.swapGroup)) score -= 15;
        // Deterministic-ish variety nudge when user clicks "Another option"
        score += ((idx * 7 + seedOffset * 13) % 9) * 0.9;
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
      }
    };

    const meta = focusMeta[focus] || focusMeta.full_burn;
    const recentIds = new Set();
    (state.workouts || []).slice(0, 2).forEach((w) => (w.exercises || []).forEach((e) => recentIds.add(e.id)));

    const usedIds = new Set();
    const usedSwapGroups = new Set();

    const targetMin = Number(profile.targetDuration || 50);
    // Scale number of main exercises to cleanly fit 45-55 min (default 50 min => 2 warmup + 6 main + 1 finisher + 2 cooldown = ~48-54 min)
    const mainCount = targetMin <= 35 ? 4 : targetMin >= 60 ? 7 : 6;
    const warmPool = available.filter((e) => e.phase === 'warmup');
    const mainPool = available.filter((e) => e.phase === 'main');
    const finPool = available.filter((e) => e.phase === 'finisher');
    const coolPool = available.filter((e) => e.phase === 'cooldown');

    const warmups = pickScored(warmPool, env === 'gym' && profile.gymCardio ? 2 : 3, {
      preferredMuscles: meta.muscles,
      favorites: state.favorites,
      usedIds,
      usedSwapGroups,
      seedOffset
    });

    // Anchor lifts first (2-3) for measurable progression + varied accessories (3-4)
    const anchorCount = focus === 'pilates_strength' ? 2 : 3;
    const anchors = pickScored(mainPool, anchorCount, {
      preferredMuscles: meta.muscles,
      favorites: state.favorites,
      recentIds,
      usedIds,
      usedSwapGroups,
      preferAnchor: true,
      preferStyle: focus === 'pilates_strength' ? 'pilates' : 'strength',
      seedOffset
    });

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

    const finishers = energy === 'gentle'
      ? []
      : pickScored(finPool, 1, {
          preferredMuscles: meta.muscles,
          favorites: state.favorites,
          recentIds,
          usedIds,
          usedSwapGroups,
          seedOffset
        });

    const cooldowns = pickScored(coolPool, 2, {
      preferredMuscles: meta.muscles,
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
    const genderMult = profile.gender === 'male' ? 1.15 : profile.gender === 'female' ? 0.92 : 1.0;
    const kcalPerMin = (energy === 'full' ? 7.6 : energy === 'gentle' ? 5.1 : 6.6) * genderMult;
    const estCalories = Math.round(estDurationMin * kcalPerMin);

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

  // Instant 1-tap swap ("Stroj je obsadený -> Vymeniť")
  function getSwapAlternatives(state, currentEx, env, excludeIds = []) {
    const exclude = new Set([currentEx.id, ...excludeIds]);
    const available = getAvailableExercises(state, env).filter((e) => !exclude.has(e.id) && e.phase === currentEx.phase);

    return available
      .map((ex) => {
        let score = 0;
        if (ex.swapGroup && ex.swapGroup === currentEx.swapGroup) score += 20;
        const sharedMuscles = (ex.muscles || []).filter((m) => (currentEx.muscles || []).includes(m)).length;
        score += sharedMuscles * 7;
        if (ex.style === currentEx.style) score += 3;
        return { ex, score };
      })
      .filter((x) => x.score >= 7)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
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
    getAvailableExercises,
    getProgressionAdvice,
    generateWorkout,
    getSwapAlternatives,
    computeWeeklyStats
  };
})();
