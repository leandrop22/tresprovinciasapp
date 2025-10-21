export async function render(container) {
  if (!container) return;
  try {
    const res = await fetch('./moduls/vida.html');
    if (!res.ok) throw new Error('404');
    const html = await res.text();
    container.innerHTML = html;
  } catch (e) {
    container.innerHTML = `
      <div class="welcome-section" style="background-color:#fef2f2;border-color:#fecaca;color:#dc2626;">
        <h1>Seguro de Vida</h1>
        <p>No se pudo cargar el contenido (vida.html). Puede que no exista.</p>
      </div>
    `;
  }
}
