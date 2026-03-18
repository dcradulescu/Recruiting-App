import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { Label } from '@/react-app/components/ui/label';
import { Badge } from '@/react-app/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/react-app/components/ui/alert';
import { 
  Activity, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Database, 
  Mail, 
  Play, 
  Settings, 
  TrendingUp,
  XCircle
} from 'lucide-react';

interface HealthCheckResult {
  id: number;
  check_type: string;
  endpoint?: string;
  status: 'healthy' | 'degraded' | 'failed';
  response_time_ms?: number;
  error_message?: string;
  created_at: string;
}

interface HealthAlert {
  id: number;
  alert_type: string;
  severity: string;
  title: string;
  description: string;
  is_resolved: number;
  created_at: string;
  email_sent: number;
}

interface HealthSummary {
  latest_results: HealthCheckResult[];
  active_alerts: HealthAlert[];
  uptime_24h: Array<{ check_type: string; uptime_percentage: string }>;
  overall_status: string;
}

export default function HealthMonitorDashboard() {
  const [summary, setSummary] = useState<HealthSummary | null>(null);
  const [config, setConfig] = useState<Record<string, string>>({});
  const [configDraft, setConfigDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [runningCheck, setRunningCheck] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    loadData();
    loadConfig();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const response = await fetch('/api/health-monitor/summary');
      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error('Failed to load health summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadConfig = async () => {
    try {
      const response = await fetch('/api/health-monitor/config');
      const data = await response.json();
      setConfig(data.config);
      setConfigDraft(data.config);
    } catch (error) {
      console.error('Failed to load config:', error);
    }
  };

  const runHealthCheck = async () => {
    setRunningCheck(true);
    try {
      await fetch('/api/health-monitor/check', { method: 'POST' });
      await loadData();
    } catch (error) {
      console.error('Failed to run health check:', error);
    } finally {
      setRunningCheck(false);
    }
  };

  const saveConfig = async () => {
    try {
      await fetch('/api/health-monitor/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configDraft)
      });
      setConfig(configDraft);
      setShowConfig(false);
    } catch (error) {
      console.error('Failed to save config:', error);
    }
  };

  const resolveAlert = async (alertId: number) => {
    try {
      await fetch(`/api/health-monitor/alerts/${alertId}/resolve`, { method: 'POST' });
      await loadData();
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">System Health Monitor</h1>
            <p className="text-gray-600 mt-2">Real-time monitoring and alerting for your application</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowConfig(!showConfig)}
              variant="outline"
              className="gap-2"
            >
              <Settings className="h-4 w-4" />
              Configure
            </Button>
            <Button
              onClick={runHealthCheck}
              disabled={runningCheck}
              className="gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Play className="h-4 w-4" />
              {runningCheck ? 'Running...' : 'Run Check Now'}
            </Button>
          </div>
        </div>

        {/* Configuration Panel */}
        {showConfig && (
          <Card>
            <CardHeader>
              <CardTitle>Monitoring Configuration</CardTitle>
              <CardDescription>Configure health check settings and email alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="check_interval">Check Interval (minutes)</Label>
                  <Input
                    id="check_interval"
                    type="number"
                    value={configDraft.check_interval_minutes || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfigDraft({ ...configDraft, check_interval_minutes: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="alert_threshold">Alert Threshold (consecutive failures)</Label>
                  <Input
                    id="alert_threshold"
                    type="number"
                    value={configDraft.alert_threshold || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfigDraft({ ...configDraft, alert_threshold: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="alert_email">Alert Email Address</Label>
                <Input
                  id="alert_email"
                  type="email"
                  value={configDraft.alert_email || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfigDraft({ ...configDraft, alert_email: e.target.value })}
                  placeholder="admin@example.com"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="enabled"
                  checked={configDraft.enabled === 'true'}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfigDraft({ ...configDraft, enabled: e.target.checked ? 'true' : 'false' })}
                  className="rounded"
                />
                <Label htmlFor="enabled">Enable automated health monitoring</Label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowConfig(false)}>Cancel</Button>
                <Button onClick={saveConfig} className="bg-blue-600 hover:bg-blue-700">Save Configuration</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Overall Status */}
        <Card className={`border-2 ${summary?.overall_status === 'healthy' ? 'border-green-200' : 'border-red-200'}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {summary?.overall_status === 'healthy' ? (
                  <CheckCircle className="h-12 w-12 text-green-500" />
                ) : (
                  <XCircle className="h-12 w-12 text-red-500" />
                )}
                <div>
                  <h2 className="text-2xl font-bold">
                    {summary?.overall_status === 'healthy' ? 'All Systems Operational' : 'System Issues Detected'}
                  </h2>
                  <p className="text-gray-600">
                    {summary?.active_alerts.length || 0} active alert{summary?.active_alerts.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              {config.last_check_at && (
                <div className="text-right text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Last check: {new Date(config.last_check_at).toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Active Alerts */}
        {summary && summary.active_alerts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {summary.active_alerts.map((alert) => (
                <Alert key={alert.id} variant="destructive">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <AlertTitle>{alert.title}</AlertTitle>
                      <AlertDescription className="mt-2">
                        {alert.description}
                        <div className="text-xs mt-2 opacity-75">
                          {new Date(alert.created_at).toLocaleString()}
                          {alert.email_sent === 1 && (
                            <span className="ml-3 inline-flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              Email sent
                            </span>
                          )}
                        </div>
                      </AlertDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveAlert(alert.id)}
                      className="ml-4"
                    >
                      Resolve
                    </Button>
                  </div>
                </Alert>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Uptime Stats */}
        {summary && summary.uptime_24h.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                24-Hour Uptime
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {summary.uptime_24h.map((stat) => (
                  <div key={stat.check_type} className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600 capitalize mb-1">
                      {stat.check_type.replace(/_/g, ' ')}
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {stat.uptime_percentage}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Latest Check Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Latest Health Checks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {summary?.latest_results.map((result, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-lg border ${getStatusColor(result.status)}`}
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <div className="font-medium capitalize">
                        {result.check_type.replace(/_/g, ' ')}
                        {result.endpoint && <span className="text-sm ml-2 text-gray-600">{result.endpoint}</span>}
                      </div>
                      {result.error_message && (
                        <div className="text-sm text-red-600 mt-1">{result.error_message}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {result.response_time_ms && (
                      <Badge variant="outline">
                        {result.response_time_ms}ms
                      </Badge>
                    )}
                    <Badge className={getStatusColor(result.status)}>
                      {result.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
