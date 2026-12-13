// Formularios de Google que salen dentro de la web.
// Pega entre las comillas el enlace de cada formulario (https://docs.google.com/forms/d/e/.../viewform).
// Si uno está vacío, la web dice que ese apartado abre pronto.
const FORMULARIOS = {
  solicitud: '',   // "Participa en los eventos"
  comentarios: ''  // "Comentarios" (solo los lees tú, en la pestaña Respuestas del formulario)
};

const TITULOS = {
  solicitud: 'Solicitud para participar en los eventos de Ejos Studios',
  comentarios: 'Comentarios para Ejos Studios'
};

document.querySelectorAll('[data-formulario]').forEach((seccion) => {
  const tipo = seccion.dataset.formulario;
  const boton = seccion.querySelector('.abrir');
  const info = seccion.querySelector('.info');
  const marco = seccion.querySelector('.marco');

  // Solo aceptamos formularios de Google: sacamos su identificador y montamos el enlace nosotros.
  const m = /^https:\/\/docs\.google\.com\/forms\/d\/e\/([\w-]{20,})\//.exec(String(FORMULARIOS[tipo] || '').trim());
  if (!m) {
    if (boton) { boton.disabled = true; boton.classList.add('apagado'); }
    info.textContent = tipo === 'comentarios' ? 'Los comentarios abren muy pronto.' : 'Las solicitudes abren muy pronto. ¡Vuelve en unos días!';
    return;
  }
  const url = 'https://docs.google.com/forms/d/e/' + m[1] + '/viewform';

  const mostrar = () => {
    if (!marco.hidden) return;
    const f = document.createElement('iframe');
    f.src = url + '?embedded=true';
    f.title = TITULOS[tipo];
    f.loading = 'lazy';
    marco.replaceChildren(f);
    marco.hidden = false;
    if (boton) boton.hidden = true;
    // Si el navegador no deja entrar con Google dentro de la web, se puede abrir aparte.
    const otra = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener noreferrer', className: 'marco-otra', textContent: '¿No se ve bien o no te deja entrar con Google? Ábrelo en otra pestaña' });
    info.replaceChildren(otra);
  };

  if (boton) boton.addEventListener('click', () => { mostrar(); marco.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  else mostrar(); // Comentarios: el recuadro sale directamente
});
