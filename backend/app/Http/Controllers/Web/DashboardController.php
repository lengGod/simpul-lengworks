<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Permintaan;
use App\Models\PerangkatDaerah;
use App\Support\Konstanta;

class DashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        $query = Permintaan::query();
        $this->batasi($query, $user);

        $perStatus = collect(Konstanta::STATUS)
            ->mapWithKeys(fn ($s) => [$s => (clone $query)->where('status', $s)->count()]);
        $total = (clone $query)->count();

        $perPrioritas = collect(Konstanta::PRIORITAS)
            ->mapWithKeys(fn ($p) => [$p => (clone $query)->where('prioritas', $p)->count()]);

        $perPd = $user->isAdmin()
            ? PerangkatDaerah::withCount('permintaan')->orderBy('nama')->get()
            : collect();

        $terbaru = (clone $query)->with(['perangkatDaerah', 'pemohon'])
            ->latest()->limit(5)->get();

        return view('dashboard.index', compact(
            'perStatus', 'total', 'perPrioritas', 'perPd', 'terbaru'
        ));
    }

    private function batasi($query, $user): void
    {
        if ($user->isOperator()) {
            $query->where('perangkat_daerah_id', $user->perangkat_daerah_id);
        } elseif ($user->isDeveloper()) {
            $query->where('developer_id', $user->id);
        }
    }
}
