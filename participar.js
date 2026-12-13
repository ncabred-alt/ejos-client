// Recuadro "Participar...": lo que se escribe se guarda en DOS sitios (si están puestos):
//  1) Tu formulario de Google (una sola pregunta de tipo Párrafo). Lo lees en Google Forms.
//  2) Tu servidor de Cloudflare. Lo lees en el launcher: panel de admin → "Solicitudes".
// Con uno de los dos basta para que funcione.
const FORMULARIO = '';   // https://docs.google.com/forms/d/e/.../viewform
const PREGUNTA = '';     // entry.123456789
const SERVIDOR = 'https://ejos-client.ejosstudios.workers.dev';     // https://ejos-client.TU-NOMBRE.workers.dev (lo pone solo "pnpm configurar")

(() => {
  const form = document.getElementById('form-participar');
  const texto = document.getElementById('mensaje');
  const boton = document.getElementById('enviar');
  const info = document.getElementById('participar-info');
  const contador = document.getElementById('contador');
  const aviso = (t, tipo = '') => { info.textContent = t; info.className = 'info ' + tipo; };

  const m = /^https:\/\/docs\.google\.com\/forms\/d\/e\/([\w-]{20,})\//.exec(FORMULARIO.trim());
  const google = m && /^entry\.\d+$/.test(PREGUNTA) ? 'https://docs.google.com/forms/d/e/' + m[1] + '/formResponse' : '';
  const servidor = /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/i.test(SERVIDOR.trim()) ? SERVIDOR.trim() + '/participar' : '';
  const listo = !!(google || servidor);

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
    const mensaje = texto.value.trim().slice(0, 1000);
    let llegado = false;

    // 1) Tu servidor: responde si lo ha guardado o por qué no (por ejemplo, demasiados envíos).
    if (servidor) {
      try {
        // "text/plain" para que el navegador no tenga que preguntar antes al servidor.
        const r = await fetch(servidor, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ mensaje }) });
        const data = await r.json().catch(() => null);
        if (r.ok && data && data.ok) llegado = true;
        else if (r.status === 400 || r.status === 429) { aviso((data && data.error) || 'No se pudo enviar.', 'error'); actualizar(); return; }
      } catch {} // si el servidor falla, lo intentamos con Google
    }

    // 2) Google: no deja leer su respuesta desde otra web; si no hay error de conexión, ha llegado.
    if (google) {
      try {
        await fetch(google, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [PREGUNTA]: mensaje }) });
        llegado = true;
      } catch {}
    }

    if (llegado) {
      localStorage.setItem('ejos-participar', String(Date.now()));
      texto.value = '';
      actualizar();
      aviso('¡Enviado! Te contestaremos pronto.', 'ok');
    } else {
      aviso('No se pudo enviar. Revisa tu internet. Si ahora hay partido de fútbol, algunas compañías bloquean webs hasta que acaba: inténtalo después.', 'error');
      actualizar();
    }
  });
})();
