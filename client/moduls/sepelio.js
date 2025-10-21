export async function render(container) {
  if (!container) return;
  try {
    const res = await fetch('./moduls/sepelio.html');
    if (!res.ok) throw new Error('404');
    const html = await res.text();
    container.innerHTML = html;
  } catch (e) {
    container.innerHTML = `
      <div class="welcome-section" style="background-color:#fef2f2;border-color:#fecaca;color:#dc2626;">
        <h1>Seguro de Sepelio</h1>
        <p>No se pudo cargar el contenido (sepelio.html). Puede que no exista.</p>
      </div>
    `;
  }
}
