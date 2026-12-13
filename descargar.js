// Pregunta a GitHub cuál es la última versión publicada y pone su enlace en el botón.
// Así no hay que tocar la web cada vez que sacas una versión nueva.
(async () => {
  const REPO = 'ncabred-alt/ejos-client';
  const boton = document.getElementById('descargar');
  const info = document.getElementById('info');

  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (r.status === 404) {
      info.textContent = 'Todavía no hay ninguna versión publicada. ¡Vuelve pronto!';
      boton.classList.add('apagado');
      boton.removeAttribute('href');
      return;
    }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const release = await r.json();
    const exe = (release.assets || []).find((a) => /\.exe$/i.test(a.name));
    if (!exe) throw new Error('sin instalador');
    // Solo aceptamos enlaces de descarga de GitHub.
    if (!/^https:\/\/github\.com\//.test(exe.browser_download_url)) throw new Error('enlace raro');
    boton.href = exe.browser_download_url;
    const mb = Math.round(exe.size / 1048576);
    const fecha = new Date(release.published_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    info.textContent = `Versión ${String(release.tag_name).replace(/^v/, '')} · ${mb} MB · ${fecha}`;
  } catch {
    // Si GitHub no responde, el botón lleva a la página de la última versión.
    info.textContent = 'Pulsa el botón y descarga el archivo .exe de la última versión.';
  }
})();
