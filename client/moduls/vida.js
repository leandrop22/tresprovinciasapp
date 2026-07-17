const API_BASE = `${window.location.origin}/tresprovinciasapp/server`;

const SUMAS  = [500000, 1000000, 2000000, 3000000, 5000000];
const EDADES = [30, 35, 40, 45, 50, 55, 60];

let _state = { suma: null, edad: null, sexo: null };

export function render(container) {
    if (!container) return;
    _state = { suma: null, edad: null, sexo: null };
    _renderForm(container);
}

// ─── Form view ────────────────────────────────────────────────────────────────

function _renderForm(container) {
    container.innerHTML = `
        <div class="cv-wrap">
            <div class="cv-section">
                <p class="cv-label">Suma asegurada</p>
                <div class="cv-grid-2" id="cv-sumas"></div>
            </div>
            <div class="cv-section">
                <p class="cv-label">Edad del titular</p>
                <div class="cv-grid-4" id="cv-edades"></div>
            </div>
            <div class="cv-section">
                <p class="cv-label">Sexo del titular</p>
                <div class="cv-grid-2">
                    <button class="cv-opt" id="cv-m">♂ Masculino</button>
                    <button class="cv-opt" id="cv-f">♀ Femenino</button>
                </div>
            </div>
            <div id="cv-error" class="cv-error" style="display:none"></div>
            <button class="cv-btn-primary" id="cv-calc" disabled>Calcular cotización →</button>
        </div>
    `;

    const sumasCont = container.querySelector('#cv-sumas');
    SUMAS.forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'cv-opt';
        btn.dataset.suma = s;
        btn.textContent = '$' + s.toLocaleString('es-AR');
        btn.addEventListener('click', () => {
            _state.suma = s;
            container.querySelectorAll('[data-suma]').forEach(b => b.classList.remove('sel'));
            btn.classList.add('sel');
            _checkReady(container);
        });
        sumasCont.appendChild(btn);
    });

    const edadesCont = container.querySelector('#cv-edades');
    EDADES.forEach(e => {
        const btn = document.createElement('button');
        btn.className = 'cv-opt';
        btn.dataset.edad = e;
        btn.textContent = e + ' a.';
        btn.addEventListener('click', () => {
            _state.edad = e;
            container.querySelectorAll('[data-edad]').forEach(b => b.classList.remove('sel'));
            btn.classList.add('sel');
            _checkReady(container);
        });
        edadesCont.appendChild(btn);
    });

    container.querySelector('#cv-m').addEventListener('click', () => _selectSexo('M', container));
    container.querySelector('#cv-f').addEventListener('click', () => _selectSexo('F', container));
    container.querySelector('#cv-calc').addEventListener('click', () => _submitForm(container));
}

function _selectSexo(v, container) {
    _state.sexo = v;
    container.querySelector('#cv-m').classList.toggle('sel', v === 'M');
    container.querySelector('#cv-f').classList.toggle('sel', v === 'F');
    _checkReady(container);
}

function _checkReady(container) {
    const btn = container.querySelector('#cv-calc');
    if (btn) btn.disabled = !(_state.suma && _state.edad && _state.sexo);
}

async function _submitForm(container) {
    const btn   = container.querySelector('#cv-calc');
    const errEl = container.querySelector('#cv-error');
    btn.disabled = true;
    btn.textContent = 'Calculando…';
    errEl.style.display = 'none';

    try {
        const res = await fetch(`${API_BASE}/cotizar-vida.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ suma: _state.suma, edad: _state.edad, sexo: _state.sexo }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        if (data.success) {
            _renderResultado(container, data);
        } else {
            errEl.textContent = data.message || 'Error al calcular. Intente nuevamente.';
            errEl.style.display = 'block';
            btn.disabled = false;
            btn.textContent = 'Calcular cotización →';
        }
    } catch {
        errEl.textContent = 'Error de conexión. Verifique su internet.';
        errEl.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Calcular cotización →';
    }
}

// ─── Resultado view ───────────────────────────────────────────────────────────

function _renderResultado(container, data) {
    const sexoLabel = _state.sexo === 'M' ? 'Masculino' : 'Femenino';

    container.innerHTML = `
        <div class="cv-wrap">
            <div class="cv-section">
                <p class="cv-label">Cobertura seleccionada</p>
                <div class="cv-det-row"><span>Suma asegurada</span><span>$${_state.suma.toLocaleString('es-AR')}</span></div>
                <div class="cv-det-row"><span>Edad del titular</span><span>${_state.edad} años</span></div>
                <div class="cv-det-row cv-det-last"><span>Sexo</span><span>${sexoLabel}</span></div>
            </div>
            <div class="cv-section">
                <p class="cv-label">Adicionales opcionales</p>
                <div id="cv-adics"></div>
            </div>
            <div class="cv-section">
                <p class="cv-label">Detalle del premio</p>
                <div id="cv-detalle"></div>
            </div>
            <div class="cv-resultado">
                <p class="cv-res-label">Premio total mensual</p>
                <p class="cv-res-valor" id="cv-total">$0</p>
                <p class="cv-res-sub">Redondeado a $100</p>
            </div>
            <button class="cv-btn-secondary" id="cv-volver">← Nueva cotización</button>
        </div>
    `;

    const adicSelected = {};

    const adicsContainer = container.querySelector('#cv-adics');
    data.adicionales.forEach(a => {
        const item = document.createElement('div');
        item.className = 'cv-adic-item';
        item.innerHTML = `
            <div class="cv-adic-info">
                <h4>${a.nombre}</h4>
                <p>${a.desc} &middot; +$${a.valor.toLocaleString('es-AR')}/mes</p>
            </div>
            <label class="cv-toggle">
                <input type="checkbox" data-id="${a.id}" data-valor="${a.valor}">
                <span class="cv-toggle-track"></span>
                <span class="cv-toggle-thumb"></span>
            </label>
        `;
        item.querySelector('input').addEventListener('change', function () {
            if (this.checked) adicSelected[a.id] = a.valor;
            else delete adicSelected[a.id];
            _updateDetalle(container, data.premioBase, adicSelected, data.adicionales);
        });
        adicsContainer.appendChild(item);
    });

    _updateDetalle(container, data.premioBase, adicSelected, data.adicionales);
    container.querySelector('#cv-volver').addEventListener('click', () => render(container));
}

function _updateDetalle(container, premioBase, adicSelected, allAdics) {
    let total = premioBase;
    let rows  = `<div class="cv-det-row"><span>Premio base</span><span>$${premioBase.toLocaleString('es-AR')}</span></div>`;

    Object.entries(adicSelected).forEach(([id, valor]) => {
        const a = allAdics.find(x => x.id === id);
        if (a) {
            rows += `<div class="cv-det-row"><span>${a.nombre}</span><span>+$${Number(valor).toLocaleString('es-AR')}</span></div>`;
            total += Number(valor);
        }
    });

    const redondeado = Math.ceil(total / 100) * 100;
    rows += `<div class="cv-det-row cv-det-total"><span>Total redondeado</span><span>$${redondeado.toLocaleString('es-AR')}</span></div>`;

    container.querySelector('#cv-detalle').innerHTML = rows;
    container.querySelector('#cv-total').textContent = '$' + redondeado.toLocaleString('es-AR');
}
