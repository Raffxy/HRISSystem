<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>{{ $contract->contract_number }}</title>
    <style>
        @page {
            margin: 22mm 20mm 22mm 20mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 10.5pt;
            color: #0f172a;
            line-height: 1.55;
        }
        .letterhead {
            border-bottom: 2px solid #059669;
            padding-bottom: 10px;
            margin-bottom: 18px;
        }
        .company-name {
            font-size: 14pt;
            font-weight: bold;
            color: #0f172a;
            margin: 0;
        }
        .company-address {
            font-size: 9pt;
            color: #475569;
            margin: 2px 0 0 0;
        }
        .additional-terms {
            margin-top: 16px;
            padding: 10px 12px;
            background: #f8fafc;
            border-left: 3px solid #059669;
            font-size: 9.5pt;
        }
    </style>
</head>
<body>
    <div class="letterhead">
        <p class="company-name">{{ $companyName }}</p>
        <p class="company-address">{{ $companyAddress }}</p>
    </div>

    {!! $bodyHtml !!}

    @if($contract->additional_terms)
        <div class="additional-terms">
            <strong>Ketentuan Tambahan:</strong><br>
            {!! nl2br(e($contract->additional_terms)) !!}
        </div>
    @endif
</body>
</html>
