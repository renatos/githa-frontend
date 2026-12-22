export const formatDate = (dateString) => {
    if (!dateString) return '';
    if (typeof dateString === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateString.trim())) {
        const [year, month, day] = dateString.trim().split('-');
        return `${day}/${month}/${year}`;
    }
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('pt-BR').format(date);
};

export const formatDateOnly = formatDate;

export const formatShortName = (fullName) => {
    if (!fullName) return '';
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1]}`;
};

export const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short'
    }).format(date);
};

export const formatCurrency = (value) => {
    if (value === null || value === undefined) return '';
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

export const formatCompactCurrency = (value) => {
    const num = Number(value ?? 0);
    if (isNaN(num)) return 'R$ 0';
    if (Math.abs(num) < 1000) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            maximumFractionDigits: 0
        }).format(num);
    }
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        notation: 'compact',
        maximumFractionDigits: 1
    }).format(num);
};

export const round2 = (val) => Math.round((val || 0) * 100) / 100;


const TWO_DIGIT_COUNTRY_CODES = new Set([
    '20', '27',
    '30', '31', '32', '33', '34', '36', '39',
    '40', '41', '43', '44', '45', '46', '47', '48', '49',
    '51', '52', '53', '54', '55', '56', '57', '58',
    '60', '61', '62', '63', '64', '65', '66',
    '81', '82', '84', '86',
    '90', '91', '92', '93', '94', '95', '98',
]);

const isBrazilWithDdi = (digits) =>
    digits.startsWith('55') && (digits.length === 12 || digits.length === 13);

export const isInternationalPhone = (phone) => {
    if (!phone) return false;
    const trimmed = String(phone).trim();
    if (!trimmed.startsWith('+')) return false;
    const digits = trimmed.replace(/\D/g, '');
    return !isBrazilWithDdi(digits);
};

export const formatInternationalPhone = (value) => {
    if (!value) return '';
    const digits = String(value).replace(/\D/g, '').substring(0, 15);
    if (digits.length === 0) return '+';

    // NANP (+1 - EUA/Canadá): +1 (XXX) XXX-XXXX
    if (digits.startsWith('1') && digits.length <= 11) {
        const rest = digits.substring(1);
        if (rest.length === 0) return '+1';
        if (rest.length <= 3) return `+1 (${rest}`;
        if (rest.length <= 6) return `+1 (${rest.substring(0, 3)}) ${rest.substring(3)}`;
        return `+1 (${rest.substring(0, 3)}) ${rest.substring(3, 6)}-${rest.substring(6)}`;
    }

    let ddiLen;
    if (digits.startsWith('1') || digits.startsWith('7')) {
        ddiLen = 1;
    } else if (digits.length >= 2 && TWO_DIGIT_COUNTRY_CODES.has(digits.substring(0, 2))) {
        ddiLen = 2;
    } else {
        ddiLen = Math.min(3, digits.length);
    }

    const ddi = digits.substring(0, ddiLen);
    const rest = digits.substring(ddiLen);
    if (rest.length === 0) return `+${ddi}`;
    if (rest.length === 8) return `+${ddi} ${rest.substring(0, 4)} ${rest.substring(4)}`;

    const groups = [];
    let i = 0;
    while (i < rest.length) {
        const remaining = rest.length - i;
        if (remaining === 4 && groups.length > 0) {
            groups.push(rest.substring(i));
            break;
        }
        const end = Math.min(i + 3, rest.length);
        groups.push(rest.substring(i, end));
        i = end;
    }
    return `+${ddi} ${groups.join(' ')}`;
};

export const formatPhone = (value) => {
    if (!value) return '';
    if (isInternationalPhone(value)) {
        return formatInternationalPhone(value);
    }
    let numericValue = String(value).replace(/\D/g, '');

    // Se vier com o DDI 55 (Brasil) e tiver 12 ou 13 dígitos, remove o 55 para formatar (DDD) Número
    if (isBrazilWithDdi(numericValue)) {
        numericValue = numericValue.substring(2);
    }

    if (numericValue.length === 11) {
        return `(${numericValue.substring(0, 2)}) ${numericValue.substring(2, 7)}-${numericValue.substring(7)}`;
    }
    if (numericValue.length === 10) {
        return `(${numericValue.substring(0, 2)}) ${numericValue.substring(2, 6)}-${numericValue.substring(6)}`;
    }
    if (numericValue.length > 2 && numericValue.length < 10) {
        return `(${numericValue.substring(0, 2)}) ${numericValue.substring(2)}`;
    }
    return numericValue;
};

export const isValidBrazilianPhone = (phone) => {
    if (!phone || isInternationalPhone(phone)) return false;
    let digits = String(phone).replace(/\D/g, '');
    if (isBrazilWithDdi(digits)) {
        digits = digits.substring(2);
    }
    return digits.length === 10 || digits.length === 11;
};

export const isValidInternationalPhone = (phone) => {
    if (!isInternationalPhone(phone)) return false;
    const digits = String(phone).replace(/\D/g, '');
    return /^\+[1-9]\d{6,14}$/.test(`+${digits}`);
};

export const isValidPhone = (phone) =>
    isValidBrazilianPhone(phone) || isValidInternationalPhone(phone);

