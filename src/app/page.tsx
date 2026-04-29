import { Heart, Trophy, Target, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">GolfTracker</h1>
          <div className="flex gap-4">
            <Link href="/auth/signin" className="text-gray-600 hover:text-gray-900">
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Get Started
            </Link>
            <Link href="/admin" className="text-xs text-gray-400 hover:text-gray-600">
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Track Scores, Win Prizes, Make an Impact
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Join our community of golfers who turn every round into an opportunity to win prizes
            and support meaningful charities. Your scores become your ticket to monthly draws.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition-colors"
          >
            Start Your Journey
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-xl shadow-sm">
            <Target className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-2xl font-semibold mb-4">Track Your Scores</h3>
            <p className="text-gray-600">
              Enter your latest Stableford scores and keep your performance history.
              Automatic management of your last 5 rounds.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm">
            <Trophy className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-2xl font-semibold mb-4">Monthly Prize Draws</h3>
            <p className="text-gray-600">
              Participate in exciting draws based on your scores. Win cash prizes with
              5-number, 4-number, and 3-number matches.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm">
            <Heart className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-2xl font-semibold mb-4">Support Charities</h3>
            <p className="text-gray-600">
              Choose a charity close to your heart. A portion of every subscription
              goes directly to making a positive impact.
            </p>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h3 className="text-3xl font-bold text-center mb-8">How It Works</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">1</div>
              <h4 className="font-semibold mb-2">Subscribe</h4>
              <p className="text-sm text-gray-600">Choose monthly or yearly plan</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">2</div>
              <h4 className="font-semibold mb-2">Enter Scores</h4>
              <p className="text-sm text-gray-600">Log your Stableford scores</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">3</div>
              <h4 className="font-semibold mb-2">Auto Enter Draws</h4>
              <p className="text-sm text-gray-600">Participate in monthly draws</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">4</div>
              <h4 className="font-semibold mb-2">Win & Give Back</h4>
              <p className="text-sm text-gray-600">Win prizes and support charity</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
