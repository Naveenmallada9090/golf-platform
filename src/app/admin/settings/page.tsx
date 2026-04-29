'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Settings as SettingsIcon, Save } from 'lucide-react'

export default function AdminSettings() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [settings, setSettings] = useState({
    platformName: 'Golf Performance Tracker',
    monthlySubscriptionPrice: 10,
    charityContributionPercentage: 10,
    prizePoolPercentage: 50,
    platformProfitPercentage: 40,
    enableDrawSimulations: true,
    maintenanceMode: false
  })
  const router = useRouter()

  useEffect(() => {
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)

    // Load settings from localStorage or defaults
    const savedSettings = localStorage.getItem('admin_settings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [router])

  const handleSave = () => {
    localStorage.setItem('admin_settings', JSON.stringify(settings))
    alert('Settings saved successfully!')
  }

  const handleInputChange = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Link
                href="/admin/dashboard"
                className="mr-4 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6 flex items-center">
                <SettingsIcon className="w-5 h-5 mr-2" />
                Platform Configuration
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Platform Settings */}
                <div className="space-y-4">
                  <h4 className="text-md font-medium text-gray-900">General Settings</h4>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Platform Name</label>
                    <input
                      type="text"
                      value={settings.platformName}
                      onChange={(e) => handleInputChange('platformName', e.target.value)}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      id="maintenanceMode"
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) => handleInputChange('maintenanceMode', e.target.checked)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="maintenanceMode" className="ml-2 block text-sm text-gray-900">
                      Maintenance Mode
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      id="enableDrawSimulations"
                      type="checkbox"
                      checked={settings.enableDrawSimulations}
                      onChange={(e) => handleInputChange('enableDrawSimulations', e.target.checked)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="enableDrawSimulations" className="ml-2 block text-sm text-gray-900">
                      Enable Draw Simulations
                    </label>
                  </div>
                </div>

                {/* Financial Settings */}
                <div className="space-y-4">
                  <h4 className="text-md font-medium text-gray-900">Financial Settings</h4>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Monthly Subscription Price ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={settings.monthlySubscriptionPrice}
                      onChange={(e) => handleInputChange('monthlySubscriptionPrice', parseFloat(e.target.value))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Charity Contribution (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={settings.charityContributionPercentage}
                      onChange={(e) => handleInputChange('charityContributionPercentage', parseInt(e.target.value))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Prize Pool Allocation (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={settings.prizePoolPercentage}
                      onChange={(e) => handleInputChange('prizePoolPercentage', parseInt(e.target.value))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Platform Profit (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={settings.platformProfitPercentage}
                      onChange={(e) => handleInputChange('platformProfitPercentage', parseInt(e.target.value))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Percentage Validation */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Percentage Validation</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Charity:</span>
                    <span className={`ml-2 font-medium ${settings.charityContributionPercentage > 100 ? 'text-red-600' : 'text-green-600'}`}>
                      {settings.charityContributionPercentage}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Prize Pool:</span>
                    <span className={`ml-2 font-medium ${settings.prizePoolPercentage > 100 ? 'text-red-600' : 'text-green-600'}`}>
                      {settings.prizePoolPercentage}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Profit:</span>
                    <span className={`ml-2 font-medium ${settings.platformProfitPercentage > 100 ? 'text-red-600' : 'text-green-600'}`}>
                      {settings.platformProfitPercentage}%
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Total allocation should equal 100% for proper revenue distribution
                </p>
              </div>

              {/* Save Button */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </button>
              </div>
            </div>
          </div>

          {/* Admin Credentials Reminder */}
          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="text-lg font-medium text-yellow-800 mb-2">Admin Access</h3>
            <p className="text-yellow-700">
              <strong>Login URL:</strong> /admin<br />
              <strong>Email:</strong> admin@digitalheroes.co.in<br />
              <strong>Password:</strong> admin123
            </p>
            <p className="text-sm text-yellow-600 mt-2">
              These credentials provide access to the admin panel. Keep them secure and change them in a production environment.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}