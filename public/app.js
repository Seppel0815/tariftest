'use strict';

const $ = {};

function cacheDom() {
    const ids = [
        'base-salary', 'yearly-preview-text', 'password-modal', 'backend-panel',
        'admin-pass-input', 'pass-error', 'results-panel', 'extra-hours-panel',
        'night-hours', 'sunday-hours', 'holiday-hours',
        'tbl-total-0', 'tbl-yearly-0', 'tbl-total-1', 'tbl-yearly-1', 'tbl-total-2', 'tbl-yearly-2',
        'kpi-total-diff', 'kpi-new-brutto', 'kpi-yearly-total',
        'det-shift-0', 'det-shift-1', 'det-shift-2',
        'det-night-0', 'det-night-1', 'det-night-2',
        'det-sun-0', 'det-sun-1', 'det-sun-2',
        'det-hol-0', 'det-hol-1', 'det-hol-2',
        'det-total-ex-0', 'det-total-ex-1', 'det-total-ex-2',
        'det-vac-0', 'det-vac-1', 'det-vac-2',
        'det-xmas-0', 'det-xmas-1', 'det-xmas-2',
        'det-fut-0', 'det-fut-1', 'det-fut-2',
        'det-jobsec-0', 'det-jobsec-1', 'det-jobsec-2',
        'det-union-0', 'det-union-1', 'det-union-2',
        'det-total-spec-0', 'det-total-spec-1', 'det-total-spec-2',
        'lbl-careflex', 'lbl-tea', 'calc-button',
        'lbl-i1', 'lbl-i2', 'lbl-i1-th1', 'lbl-i2-th1', 'lbl-i1-th2', 'lbl-i2-th2',
        'lbl-xmas', 'lbl-fut', 'lbl-night-val', 'lbl-sun-val', 'lbl-hol-val',
        'admin-inc-1', 'admin-inc-2', 'admin-jobsec', 'admin-vac',
        'admin-xmas', 'admin-future', 'admin-union-bonus',
        'admin-shift-part', 'admin-shift-full', 'admin-night', 'admin-sun', 'admin-hol',
        'admin-tea', 'admin-careflex',
    ];
    ids.forEach(function (id) {
        $[id] = document.getElementById(id);
    });
}

let cfg = {
    i1: 2.10, i2: 2.40, vac: 1200, xmas: 95, fut: 23, jobsec: 300,
    unionBonusHours: 8, teaTotal: 613.55, careFlexMonth: 33.65,
    shiftPart: 6.0, shiftFull: 10.0, night: 15.0, sun: 60.0, hol: 150.0,
    hoursPerMonth: 163
};

let authToken = null;

async function api(method, path, body, useAuth) {
    var headers = { 'Content-Type': 'application/json' };
    if (useAuth && authToken) {
        headers['Authorization'] = 'Bearer ' + authToken;
    }
    var opts = { method: method, headers: headers };
    if (body !== undefined) {
        opts.body = JSON.stringify(body);
    }
    var res = await fetch(path, opts);
    if (!res.ok) {
        var err;
        try {
            err = await res.json();
        } catch (_) {
            err = { error: 'Netzwerkfehler' };
        }
        throw new Error(err.error || 'API-Fehler');
    }
    return res.json();
}

async function loadConfig() {
    try {
        var serverCfg = await api('GET', '/api/config');
        cfg = Object.assign({}, cfg, serverCfg);
        populateAdminFields();
        updateLabels();
        updateYearlyPreview();
    } catch (e) {
        console.warn('Config-Load fehlgeschlagen, nutze Defaults:', e.message);
        updateLabels();
        updateYearlyPreview();
    }
}

function populateAdminFields() {
    var map = [
        { id: 'admin-inc-1', key: 'i1' },
        { id: 'admin-inc-2', key: 'i2' },
        { id: 'admin-vac', key: 'vac' },
        { id: 'admin-xmas', key: 'xmas' },
        { id: 'admin-future', key: 'fut' },
        { id: 'admin-jobsec', key: 'jobsec' },
        { id: 'admin-union-bonus', key: 'unionBonusHours' },
        { id: 'admin-shift-part', key: 'shiftPart' },
        { id: 'admin-shift-full', key: 'shiftFull' },
        { id: 'admin-night', key: 'night' },
        { id: 'admin-sun', key: 'sun' },
        { id: 'admin-hol', key: 'hol' },
        { id: 'admin-tea', key: 'teaTotal' },
        { id: 'admin-careflex', key: 'careFlexMonth' },
    ];
    map.forEach(function (entry) {
        if ($[entry.id]) {
            $[entry.id].value = cfg[entry.key];
        }
    });
}

async function login(password) {
    var data = await api('POST', '/api/admin/login', { password: password });
    authToken = data.token;
}

function togglePasswordModal() {
    if ($['backend-panel'].style.display === 'block') {
        closeBackend();
        return;
    }
    if ($['password-modal'].classList.contains('hidden')) {
        $['password-modal'].classList.remove('hidden');
        $['admin-pass-input'].value = '';
        $['pass-error'].style.display = 'none';
        $['admin-pass-input'].focus();
    } else {
        $['password-modal'].classList.add('hidden');
    }
}

function handlePassKey(e) {
    if (e.key === 'Enter') {
        checkPassword();
    }
}

async function checkPassword() {
    var pass = $['admin-pass-input'].value;
    try {
        await login(pass);
        $['password-modal'].classList.add('hidden');
        $['backend-panel'].style.display = 'block';
        populateAdminFields();
    } catch (_) {
        $['pass-error'].style.display = 'block';
    }
}

function closeBackend() {
    $['backend-panel'].style.display = 'none';
    $['password-modal'].classList.add('hidden');
}

async function saveAdminSettings() {
    var updated = {
        i1: parseFloat($['admin-inc-1'].value) || 0,
        i2: parseFloat($['admin-inc-2'].value) || 0,
        vac: parseFloat($['admin-vac'].value) || 0,
        xmas: parseFloat($['admin-xmas'].value) || 0,
        fut: parseFloat($['admin-future'].value) || 0,
        jobsec: parseFloat($['admin-jobsec'].value) || 0,
        unionBonusHours: parseFloat($['admin-union-bonus'].value) || 0,
        teaTotal: parseFloat($['admin-tea'].value) || 0,
        careFlexMonth: parseFloat($['admin-careflex'].value) || 0,
        shiftPart: parseFloat($['admin-shift-part'].value) || 0,
        shiftFull: parseFloat($['admin-shift-full'].value) || 0,
        night: parseFloat($['admin-night'].value) || 0,
        sun: parseFloat($['admin-sun'].value) || 0,
        hol: parseFloat($['admin-hol'].value) || 0,
    };

    try {
        var config = await api('POST', '/api/config', updated, true);
        cfg = Object.assign({}, cfg, config);
        updateLabels();
        closeBackend();
        showToast('Einstellungen erfolgreich gespeichert', 'success');
    } catch (e) {
        showToast('Fehler beim Speichern: ' + e.message, 'error');
    }
}

function showToast(msg, type) {
    var existing = document.querySelector('.toast');
    if (existing) existing.remove();

    type = type || 'info';
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = msg;
    document.body.appendChild(toast);

    requestAnimationFrame(function () {
        toast.classList.add('toast-visible');
    });

    setTimeout(function () {
        toast.classList.remove('toast-visible');
        setTimeout(function () { toast.remove(); }, 300);
    }, 3000);
}

function updateLabels() {
    var labelMap = [
        { id: 'lbl-i1', val: cfg.i1 },
        { id: 'lbl-i2', val: cfg.i2 },
        { id: 'lbl-i1-th1', val: cfg.i1 },
        { id: 'lbl-i2-th1', val: cfg.i2 },
        { id: 'lbl-i1-th2', val: cfg.i1 },
        { id: 'lbl-i2-th2', val: cfg.i2 },
        { id: 'lbl-xmas', val: cfg.xmas },
        { id: 'lbl-fut', val: cfg.fut },
        { id: 'lbl-night-val', val: cfg.night },
        { id: 'lbl-sun-val', val: cfg.sun },
        { id: 'lbl-hol-val', val: cfg.hol },
    ];
    labelMap.forEach(function (entry) {
        if ($[entry.id]) {
            $[entry.id].innerText = entry.val;
        }
    });
}

function calcExtrasDetailed(base) {
    var type = document.querySelector('input[name="shift-type"]:checked').value;
    var shiftPct = type === 'vollkonti' ? cfg.shiftFull : (type === 'teilkonti' ? cfg.shiftPart : 0);
    var hourly = base / cfg.hoursPerMonth;
    var nHrs = parseFloat($['night-hours'].value) || 0;
    var sHrs = parseFloat($['sunday-hours'].value) || 0;
    var hHrs = parseFloat($['holiday-hours'].value) || 0;

    var shiftFlat = base * (shiftPct / 100);
    var nightBonus = nHrs * hourly * (cfg.night / 100);
    var sunBonus = sHrs * hourly * (cfg.sun / 100);
    var holBonus = hHrs * hourly * (cfg.hol / 100);

    return {
        shiftFlat: shiftFlat,
        nightBonus: nightBonus,
        sunBonus: sunBonus,
        holBonus: holBonus,
        total: shiftFlat + nightBonus + sunBonus + holBonus
    };
}

function calcSpecial(base) {
    var hourlyRate = base / cfg.hoursPerMonth;
    var unionVal = cfg.unionBonusHours * hourlyRate;
    var xmas = base * (cfg.xmas / 100);
    var fut = base * (cfg.fut / 100);

    return {
        vac: cfg.vac,
        xmas: xmas,
        fut: fut,
        jobsec: cfg.jobsec,
        unionVal: unionVal,
        total: cfg.vac + xmas + fut + cfg.jobsec + unionVal
    };
}

function format(val) {
    return val.toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + ' €';
}

function logSalaryAnonymously(salary, shiftType) {
    api('POST', '/api/log-salary', {
        salary: salary,
        shift: shiftType,
        timestamp: new Date().toISOString()
    }).catch(function () {});
}

function renderResults(extras, specials, totalMonth, yearly) {
    var i;
    for (i = 0; i < 3; i++) {
        $['tbl-total-' + i].innerText = format(totalMonth[i]);
        $['tbl-yearly-' + i].innerText = format(yearly[i]);
    }

    $['kpi-total-diff'].innerText = '+' + format(yearly[2] - yearly[0]);
    $['kpi-new-brutto'].innerText = format(totalMonth[2]);
    $['kpi-yearly-total'].innerText = format(yearly[2]);

    for (i = 0; i < 3; i++) {
        $['det-shift-' + i].innerText = format(extras[i].shiftFlat);
        $['det-night-' + i].innerText = format(extras[i].nightBonus);
        $['det-sun-' + i].innerText = format(extras[i].sunBonus);
        $['det-hol-' + i].innerText = format(extras[i].holBonus);
        $['det-total-ex-' + i].innerText = format(extras[i].total);
    }

    for (i = 0; i < 3; i++) {
        $['det-vac-' + i].innerText = format(specials[i].vac);
        $['det-xmas-' + i].innerText = format(specials[i].xmas);
        $['det-fut-' + i].innerText = format(specials[i].fut);
        $['det-jobsec-' + i].innerText = format(specials[i].jobsec);
        $['det-union-' + i].innerText = format(specials[i].unionVal);
        $['det-total-spec-' + i].innerText = format(specials[i].total);
    }

    $['lbl-careflex'].innerText = format(cfg.careFlexMonth * 12).replace(' €', '');
    $['lbl-tea'].innerText = format(cfg.teaTotal).replace(' €', '');

    $['results-panel'].classList.remove('hidden');
}

function calculateTariff() {
    var base0 = parseFloat($['base-salary'].value);
    if (isNaN(base0) || base0 <= 0) return;

    var type = document.querySelector('input[name="shift-type"]:checked').value;
    logSalaryAnonymously(base0, type);

    var base1 = base0 * (1 + cfg.i1 / 100);
    var base2 = base1 * (1 + cfg.i2 / 100);
    var bases = [base0, base1, base2];

    var extras = bases.map(function (b) { return calcExtrasDetailed(b); });
    var specials = bases.map(function (b) { return calcSpecial(b); });

    var totalMonth = bases.map(function (b, i) {
        return b + extras[i].total;
    });

    var yearly = totalMonth.map(function (tm, i) {
        return tm * 12 + specials[i].total;
    });

    renderResults(extras, specials, totalMonth, yearly);
}

function toggleShiftOptions() {
    var type = document.querySelector('input[name="shift-type"]:checked').value;
    if (type === 'none') {
        $['extra-hours-panel'].classList.add('hidden');
        $['night-hours'].value = 0;
        $['sunday-hours'].value = 0;
        $['holiday-hours'].value = 0;
    } else {
        $['extra-hours-panel'].classList.remove('hidden');
        if (parseFloat($['night-hours'].value) === 0) {
            if (type === 'vollkonti') {
                $['night-hours'].value = 40;
                $['sunday-hours'].value = 16;
                $['holiday-hours'].value = 8;
            } else {
                $['night-hours'].value = 20;
            }
        }
    }
}

function updateYearlyPreview() {
    var base = parseFloat($['base-salary'].value) || 0;
    $['yearly-preview-text'].innerText = 'Jahresgrundgehalt (12x): ' + format(base * 12);
}

function initApp() {
    cacheDom();

    loadConfig();

    $['base-salary'].addEventListener('input', updateYearlyPreview);

    document.querySelectorAll('input[name="shift-type"]').forEach(function (el) {
        el.addEventListener('change', toggleShiftOptions);
    });
}
