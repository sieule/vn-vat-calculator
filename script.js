/* =========================================================
 * vn-vat-calculator - i18n (vi/en/ja)
 * Từ điển mặc định được nhúng trực tiếp (không cần lang.json)
 * Số định dạng theo locale: vi-VN dùng ".", en-US/ja-JP dùng ","
 * ========================================================= */

/* ---------- TỪ ĐIỂN MẶC ĐỊNH (thay cho lang.json) ---------- */
const DEFAULT_TRANSLATIONS = {
  vi: {
    page_title: "Công cụ tính thuế GTGT",
    heading: "Máy Tính VAT",
    lang_label: "Ngôn ngữ",
    button_home: "Về trang chủ",
    label_amount: "Số tiền:",
    placeholder_amount: "Nhập số tiền",
    label_vat_rate: "Thuế GTGT:",
    vat_exempt: "Không chịu thuế",
    vat_0: "0%",
    vat_5: "5%",
    vat_8: "8%",
    vat_10: "10%",
    label_price_type: "Số tiền là:",
    price_vat_exclusive: "Chưa bao gồm VAT",
    price_vat_inclusive: "Đã bao gồm VAT",
    heading_result: "Kết quả:",
    label_price_before: "Giá trước thuế:",
    label_vat_amount: "Thuế GTGT (VAT):",
    label_price_after: "Giá sau thuế:",
    currency: "VND",
    copied: "Đã sao chép!",
    locale: "vi-VN"
  },
  en: {
    page_title: "VAT Calculator",
    heading: "VAT Calculator",
    lang_label: "Language",
    button_home: "Back to Home",
    label_amount: "Amount:",
    placeholder_amount: "Enter amount",
    label_vat_rate: "VAT rate:",
    vat_exempt: "Tax exempt",
    vat_0: "0%",
    vat_5: "5%",
    vat_8: "8%",
    vat_10: "10%",
    label_price_type: "The amount is:",
    price_vat_exclusive: "VAT exclusive",
    price_vat_inclusive: "VAT inclusive",
    heading_result: "Result:",
    label_price_before: "Price before tax:",
    label_vat_amount: "VAT amount:",
    label_price_after: "Price after tax:",
    currency: "VND",
    copied: "Copied!",
    locale: "en-US"
  },
  ja: {
    page_title: "付加価値税計算ツール",
    heading: "VAT計算機",
    lang_label: "言語",
    button_home: "ホームに戻る",
    label_amount: "金額:",
    placeholder_amount: "金額を入力",
    label_vat_rate: "付加価値税率:",
    vat_exempt: "非課税",
    vat_0: "0%",
    vat_5: "5%",
    vat_8: "8%",
    vat_10: "10%",
    label_price_type: "金額の種類:",
    price_vat_exclusive: "税抜き",
    price_vat_inclusive: "税込み",
    heading_result: "結果:",
    label_price_before: "税抜価格:",
    label_vat_amount: "付加価値税 (VAT):",
    label_price_after: "税込価格:",
    currency: "VND",
    copied: "コピーしました！",
    locale: "ja-JP"
  }
};

/* ---------- STATE ---------- */
let translations = {};
let currentLang = localStorage.getItem('lang') || 'vi';

/* ====================== i18n ====================== */

function t(key) {
    if (!translations[currentLang]) return key;
    const val = translations[currentLang][key];
    return val != null ? val : key;
}

function currentLocale() {
    if (translations[currentLang] && translations[currentLang].locale) {
        return translations[currentLang].locale;
    }
    return 'vi-VN';
}

function loadLang() {
    translations = JSON.parse(JSON.stringify(DEFAULT_TRANSLATIONS));
    if (!translations[currentLang]) currentLang = 'vi';
}

function applyLanguage(lang) {
    if (!translations[lang]) lang = 'vi';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;

    // Format lại input + kết quả theo locale mới
    reformatInput();
    calculateVAT();
}

/* ====================== FORMAT SỐ ====================== */

/* Bỏ hết ký tự phân cách (dấu chấm, phẩy, khoảng trắng) → trả về số nguyên */
function parseAmount(str) {
    const cleaned = String(str).replace(/[.,\s]/g, '');
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
}

/* Format số nguyên theo locale hiện tại */
function formatNumber(n) {
    return Math.round(n).toLocaleString(currentLocale());
}

/* Format lại giá trị đang có trong ô input theo locale mới */
function reformatInput() {
    const input1 = document.getElementById('input1');
    if (!input1 || !input1.value) return;
    const n = parseAmount(input1.value);
    input1.value = n ? formatNumber(n) : '';
}

/* ====================== LOGIC CHÍNH ====================== */

function calculateVAT() {
    const input1    = document.getElementById('input1');
    const selected2 = document.getElementById('selected2');
    const selected3 = document.getElementById('selected3');
    const output1   = document.getElementById('output1');
    const output2   = document.getElementById('output2');
    const output3   = document.getElementById('output3');

    const rawInput1 = parseAmount(input1.value);
    const vatRate   = parseFloat(selected2.value);
    const vatType   = selected3.value;

    let priceBeforeVAT = 0, vatAmount = 0, priceAfterVAT = 0;

    if (vatType === 'chua') {
        priceBeforeVAT = rawInput1;
        vatAmount = Math.round(priceBeforeVAT * vatRate);
        priceAfterVAT = priceBeforeVAT + vatAmount;
    } else if (vatType === 'da') {
        priceAfterVAT = rawInput1;
        vatAmount = Math.round(priceAfterVAT * vatRate / (1 + vatRate));
        priceBeforeVAT = priceAfterVAT - vatAmount;
    }

    output1.textContent = formatNumber(priceBeforeVAT);
    output2.textContent = formatNumber(vatAmount);
    output3.textContent = formatNumber(priceAfterVAT);
}

/* ====================== COPY + TOOLTIP ====================== */

function showCopyTooltip(targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const tooltip = document.createElement('div');
    tooltip.className = 'copy-tooltip';
    tooltip.textContent = t('copied');
    tooltip.style.top  = `${rect.top - 34}px`;
    tooltip.style.left = `${rect.left + rect.width / 2}px`;
    document.body.appendChild(tooltip);
    setTimeout(() => tooltip.remove(), 900);
}

function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    }
    // Fallback cho file:// hoặc trình duyệt cũ
    const temp = document.createElement('input');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    try { document.execCommand('copy'); } catch (e) { /* silent */ }
    document.body.removeChild(temp);
    return Promise.resolve();
}

function setupCopy() {
    ['output1', 'output2', 'output3'].forEach(id => {
        const output = document.getElementById(id);
        if (!output) return;
        output.classList.add('copy-target');
        output.addEventListener('click', function () {
            const text = this.textContent.trim();
            if (!text || text === '0') return;

            copyText(text);
            this.classList.add('copied');
            setTimeout(() => this.classList.remove('copied'), 600);
            showCopyTooltip(this);
        });
    });
}

/* ====================== INIT ====================== */

function init() {
    loadLang(); // đồng bộ

    const input1    = document.getElementById('input1');
    const selected2 = document.getElementById('selected2');
    const selected3 = document.getElementById('selected3');

    // Một listener duy nhất cho input1: vừa format vừa tính
    input1.addEventListener('input', function () {
        const n = parseAmount(this.value);
        this.value = n ? formatNumber(n) : '';
        calculateVAT();
    });

    // Enter trong ô input cũng tính lại (không cần thiết nhưng tự nhiên)
    input1.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); calculateVAT(); }
    });

    selected2.addEventListener('change', calculateVAT);
    selected3.addEventListener('change', calculateVAT);

    setupCopy();

    document.getElementById('langSelect')
        .addEventListener('change', e => applyLanguage(e.target.value));

    applyLanguage(currentLang);
}

init();