<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ValidateInputLimits
{
    /**
     * Atmeta reikšmes, kurių negali apdoroti užklausos filtras arba duomenų bazės stulpelis.
     *
     * Ribos atitinka products lentelę: price yra decimal(8, 2).
     */
    public function handle(Request $request, Closure $next): Response
    {
        $request->validate([
            'title' => ['nullable', 'string'],
            'price' => ['nullable', 'numeric', 'max:999999.99'],
        ]);

        return $next($request);
    }
}
