<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class PortalAuthController extends Controller
{
    /**
     * Dedicated Sign In / Sign Up Portal with tab switching:
     * - Internal LGU Sign In
     * - Bidder Sign In & Public Registration
     * Plus Quick Demo Role Switcher for testing Super Admin, Admin (BAC), and Bidder accounts.
     */
    public function showPortal(Request $request): Response
    {
        return Inertia::render('portal-auth', [
            'initialTab' => $request->query('tab', 'lgu-login'),
        ]);
    }

    /**
     * Handle Login for both LGU Personnel and Bidders.
     */
    public function login(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return back()->withErrors([
                'email' => 'Invalid credentials provided for Digos City LGU Procurement Portal.',
            ])->onlyInput('email');
        }

        if ($user->status === 'Inactive' || $user->status === 'Deactivated') {
            return back()->withErrors([
                'email' => 'This account has been deactivated by the Super Admin.',
            ])->onlyInput('email');
        }

        Auth::login($user, $request->boolean('remember', true));
        $request->session()->regenerate();

        if ($user->role === 'Bidder') {
            return redirect()->route('pre-screener.index');
        }

        return redirect()->route('dashboard');
    }

    /**
     * Handle Public Bidder / Supplier Registration.
     */
    public function registerBidder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'contact_person' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:50'],
            'tin_number' => ['required', 'string', 'max:50'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $user = User::create([
            'name' => $validated['company_name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'Bidder',
            'department' => 'REGISTERED SUPPLIER / BIDDER',
            'company_name' => $validated['company_name'],
            'contact_person' => $validated['contact_person'],
            'phone' => $validated['phone'],
            'tin_number' => $validated['tin_number'],
            'status' => 'Active',
            'email_verified_at' => now(),
        ]);

        Supplier::create([
            'user_id' => $user->id,
            'name' => $validated['company_name'],
            'contact' => $validated['contact_person'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'tin_number' => $validated['tin_number'],
            'address' => 'Digos City, Davao del Sur',
            'status' => 'Active',
        ]);

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->route('pre-screener.index');
    }

    /**
     * Instant Demo Account Login / Role Switcher (Super Admin, Admin BAC, Bidder).
     */
    public function quickSwitch(Request $request): RedirectResponse
    {
        $email = $request->input('email', 'howard@egovdigos.com');
        $user = User::where('email', $email)->first();

        if ($user) {
            Auth::login($user, true);
            $request->session()->regenerate();

            if ($user->role === 'Bidder') {
                return redirect()->route('pre-screener.index');
            }
        }

        return redirect()->route('dashboard');
    }

    /**
     * Logout and redirect to Landing Page.
     */
    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}

