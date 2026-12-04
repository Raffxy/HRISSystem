const MONTHS_ID = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

export function formatRupiah(amount: number | string | null | undefined): string {
    const numeric = Number(amount ?? 0);
    if (Number.isNaN(numeric)) {
        return 'Rp 0';
    }

    return `Rp ${new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 0,
    }).format(numeric)}`;
}

export function formatDateId(dateInput: string | null | undefined): string {
    if (!dateInput) {
        return '-';
    }

    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
        return dateInput;
    }

    return `${parsed.getDate()} ${MONTHS_ID[parsed.getMonth()]} ${parsed.getFullYear()}`;
}

export function formatDateTimeId(dateInput: string | null | undefined): string {
    if (!dateInput) {
        return '-';
    }

    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
        return dateInput;
    }

    const hours = String(parsed.getHours()).padStart(2, '0');
    const minutes = String(parsed.getMinutes()).padStart(2, '0');

    return `${formatDateId(dateInput)}, ${hours}:${minutes} WIB`;
}

export function formatTimeShort(dateInput: string | null | undefined): string {
    if (!dateInput) {
        return '-';
    }

    const parsed = new Date(dateInput);
    if (!Number.isNaN(parsed.getTime()) && dateInput.includes('T')) {
        return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`;
    }

    return dateInput.slice(0, 5);
}
