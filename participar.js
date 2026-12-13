// Recuadro "Participar...": lo que se escribe se envía a TU formulario de Google
// (a una sola pregunta de tipo Párrafo). Las respuestas solo las ves tú, en Google Forms.
// Rellena estas dos líneas con el enlace de tu formulario y el número de su pregunta.
const FORMULARIO = '';   // https://docs.google.com/forms/d/e/.../viewform
const PREGUNTA = '';     // entry.123456789

(() => {
  const form = document.getElementById('form-participar');
  const texto = document.getElementById('mensaje');
  const boton = document.getElementById('enviar');
  const info = document.getElementById('participar-info');
  const contador = document.getElementById('contador');
  const aviso = (t, tipo = '') => { info.textContent = t; info.className = 'info ' + tipo; };

  const m = /^https:\/\/docs\.google\.com\/forms\/d\/e\/([\w-]{20,})\//.exec(FORMULARIO.trim());
  const listo = m && /^entry\.\d+$/.test(PREGUNTA);
  const destino = listo ? 'https://docs.google.com/forms/d/e/' + m[1] + '/formResponse' : '';

  const actualizar = () => {
    contador.textContent = texto.value.length + ' / 1000';
    boton.disabled = !listo || texto.value.trim().length < 10;
  };
  texto.addEventListener('input', actualizar);
  actualizar();
  if (!listo) aviso('Las solicitudes abren muy pronto. ¡Vuelve en unos días!');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!listo || boton.disabled) return;
    if (form.web.value) return; // un robot ha rellenado la trampa
    const ultima = Number(localStorage.getItem('ejos-participar') || 0);
    if (Date.now() - ultima < 60000) return aviso('Ya has enviado algo hace un momento. Espera un minuto.', 'error');

    boton.disabled = true;
    aviso('Enviando...');
    try {
      // Google no deja leer su respuesta desde otra web: si no hay error de conexión, ha llegado.
      await fetch(destino, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [PREGUNTA]: texto.value.trim().slice(0, 1000) }) });
      localStorage.setItem('ejos-participar', String(Date.now()));
      texto.value = '';
      actualizar();
      aviso('¡Enviado! Te contestaremos pronto.', 'ok');
    } catch {
      aviso('No se pudo enviar. Revisa tu conexión a internet y vuelve a intentarlo.', 'error');
      actualizar();
    }
  });
})();
