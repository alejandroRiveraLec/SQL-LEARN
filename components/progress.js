// progress.js
// Maneja el progreso del usuario (lecciones completadas y XP) usando
// localStorage, de modo que se conserve entre sesiones del navegador.

window.Progress = (function () {
  const KEY = 'sqllearn_progress_v1';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const data = raw ? JSON.parse(raw) : null;
      if (data && Array.isArray(data.completadas)) return data;
    } catch (e) {
      // localStorage corrupto o no disponible: empezamos de cero.
    }
    return { completadas: [], xp: 0 };
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      // Modo privado o sin espacio: el progreso simplemente no persiste.
    }
  }

  return {
    estaCompletada(id) {
      return load().completadas.includes(id);
    },

    // Marca una lección como completada (si no lo estaba) y suma su XP.
    // Devuelve true solo la primera vez que se completa.
    completar(id, xp) {
      const data = load();
      if (data.completadas.includes(id)) return false;
      data.completadas.push(id);
      data.xp += xp || 0;
      save(data);
      return true;
    },

    totalCompletadas() {
      return load().completadas.length;
    },

    totalXP() {
      return load().xp;
    },

    reset() {
      save({ completadas: [], xp: 0 });
    },
  };
})();
