// Apartado "Participa en los eventos": muestra tu formulario de Google dentro de la web.
// Pega entre las comillas el enlace de tu formulario (https://docs.google.com/forms/d/e/.../viewform).
// Si lo dejas vacío, la web dice que las solicitudes abren pronto.
const FORMULARIO = '';

(() => {
  const boton = document.getElementById('abrir-solicitud');
  const info = document.getElementById('solicitud-info');
  const marco = document.getElementById('solicitud-marco');

  // Solo aceptamos formularios de Google: sacamos su identificador y montamos el enlace nosotros.
  const m = /^https:\/\/docs\.google\.com\/forms\/d\/e\/([\w-]{20,})\//.exec(FORMULARIO.trim());
  if (!m) {
    boton.disabled = true;
    boton.classList.add('apagado');
    info.textContent = 'Las solicitudes abren muy pronto. ¡Vuelve en unos días!';
    return;
  }
  const url = 'https://docs.google.com/forms/d/e/' + m[1] + '/viewform';

  boton.addEventListener('click', () => {
    if (!marco.hidden) return;
    const f = document.createElement('iframe');
    f.src = url + '?embedded=true';
    f.title = 'Solicitud para participar en los eventos de Ejos Studios';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer';
    marco.replaceChildren(f);
    marco.hidden = false;
    boton.hidden = true;
    const otra = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener noreferrer', className: 'marco-otra', textContent: '¿No se ve bien? Abre la solicitud en otra pestaña' });
    info.replaceChildren(otra);
    marco.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
