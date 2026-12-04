<?php

namespace App\Http\Middleware;

use App\Models\Applicant;
use App\Models\Interview;
use App\Models\PkwtContract;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ValidateTrackingToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = (string) $request->route('token', '');

        if (strlen($token) !== 40 || ! ctype_alnum($token)) {
            abort(404, 'Tautan pelacakan lamaran tidak valid.');
        }

        $applicant = Applicant::query()
            ->with(['jobPosting.department:id,code,name', 'jobPosting.position:id,code,name'])
            ->where('tracking_token', $token)
            ->first();

        if (! $applicant) {
            abort(404, 'Data lamaran tidak ditemukan.');
        }

        $interview = $request->route('interview');
        if ($interview instanceof Interview && (int) $interview->applicant_id !== (int) $applicant->id) {
            abort(404, 'Jadwal interview tidak ditemukan untuk pelamar ini.');
        }

        $contract = $request->route('contract');
        if ($contract instanceof PkwtContract && (int) $contract->applicant_id !== (int) $applicant->id) {
            abort(404, 'Dokumen PKWT tidak ditemukan untuk pelamar ini.');
        }

        $request->attributes->set('tracked_applicant', $applicant);

        return $next($request);
    }
}
