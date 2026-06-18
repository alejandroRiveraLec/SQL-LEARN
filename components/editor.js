// editor.js
// Crea el editor SQL sobre un <textarea> usando CodeMirror, con resaltado de
// sintaxis y el atajo Ctrl/Cmd + Enter para ejecutar.

window.Editor = (function () {
  return {
    // textarea: elemento <textarea> a convertir.
    // onRun: callback que se llama al presionar Ctrl/Cmd + Enter.
    crear(textarea, onRun) {
      const cm = CodeMirror.fromTextArea(textarea, {
        mode: 'text/x-sql',
        theme: 'material-darker',
        lineNumbers: true,
        lineWrapping: true,
        smartIndent: true,
        matchBrackets: true,
        autofocus: true,
        extraKeys: {
          'Ctrl-Enter': () => onRun(),
          'Cmd-Enter': () => onRun(),
        },
      });
      return cm;
    },
  };
})();
