import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import { Button } from "@/react-app/components/ui/button";
import { Badge } from "@/react-app/components/ui/badge";
import { AlertCircle, CheckCircle, ArrowRight, Clock, Users, Settings, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/react-app/components/ui/alert";

interface Status {
  id: number;
  status_code: string;
  status_name: string;
  status_category: string;
  description: string;
  is_terminal: boolean;
  display_order: number;
  portal_access: string;
  default_workflow_id: number | null;
}

export default function StatusManagement() {
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);

  useEffect(() => {
    loadStatuses();
  }, []);

  const loadStatuses = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/candidate-status/statuses");
      if (!response.ok) throw new Error("Failed to load statuses");
      const data = await response.json();
      setStatuses(data.statuses);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const initializeWorkflows = async () => {
    try {
      setInitializing(true);
      setError(null);
      setSuccess(null);
      
      const response = await fetch("/api/initialize-status-workflows", {
        method: "POST"
      });
      
      if (!response.ok) throw new Error("Failed to initialize workflows");
      
      const data = await response.json();
      setSuccess(data.message);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setInitializing(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "pipeline": return "bg-blue-100 text-blue-800 border-blue-300";
      case "active": return "bg-green-100 text-green-800 border-green-300";
      case "terminal": return "bg-red-100 text-red-800 border-red-300";
      default: return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getPortalAccessBadge = (access: string) => {
    const colors = {
      none: "bg-gray-100 text-gray-800",
      limited: "bg-yellow-100 text-yellow-800",
      applicant: "bg-blue-100 text-blue-800",
      employee: "bg-green-100 text-green-800"
    };
    return <Badge className={colors[access as keyof typeof colors] || colors.none}>{access}</Badge>;
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const pipelineStatuses = statuses.filter(s => s.status_category === "pipeline");
  const activeStatuses = statuses.filter(s => s.status_category === "active");
  const terminalStatuses = statuses.filter(s => s.status_category === "terminal");

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Status Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage candidate statuses and automated workflow triggers
          </p>
        </div>
        <Button
          onClick={initializeWorkflows}
          disabled={initializing}
          className="gap-2"
        >
          {initializing ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Initializing...
            </>
          ) : (
            <>
              <Settings className="h-4 w-4" />
              Initialize Workflows
            </>
          )}
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>How Status-Based Workflows Work</CardTitle>
          <CardDescription>
            Automatic nurture campaigns trigger when candidates move through your hiring funnel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <Users className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <h4 className="font-semibold">Status Changes</h4>
                <p className="text-sm text-muted-foreground">
                  When a candidate's status changes, workflows are automatically triggered
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <Clock className="h-5 w-5 text-purple-500 mt-0.5" />
              <div>
                <h4 className="font-semibold">Nurture Sequences</h4>
                <p className="text-sm text-muted-foreground">
                  Pre-built email drip campaigns guide candidates to the next step
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-semibold">Portal Access</h4>
                <p className="text-sm text-muted-foreground">
                  Each status determines what portal features candidates can access
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRight className="h-5 w-5 text-blue-500" />
            Pipeline Statuses
          </CardTitle>
          <CardDescription>
            Candidates progress through these stages during recruitment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {pipelineStatuses.map((status, idx) => (
              <div key={status.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-3 flex-1">
                  <Badge className={getCategoryColor(status.status_category)}>
                    {status.status_code}
                  </Badge>
                  <div className="flex-1">
                    <h4 className="font-semibold">{status.status_name}</h4>
                    <p className="text-sm text-muted-foreground">{status.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getPortalAccessBadge(status.portal_access)}
                  {idx < pipelineStatuses.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Active Employee Statuses
          </CardTitle>
          <CardDescription>
            Candidates who have been hired and onboarded
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activeStatuses.map((status) => (
              <div key={status.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <Badge className={getCategoryColor(status.status_category)}>
                  {status.status_code}
                </Badge>
                <div className="flex-1">
                  <h4 className="font-semibold">{status.status_name}</h4>
                  <p className="text-sm text-muted-foreground">{status.description}</p>
                </div>
                {getPortalAccessBadge(status.portal_access)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Terminal Statuses
          </CardTitle>
          <CardDescription>
            Final statuses where candidates exit the pipeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {terminalStatuses.map((status) => (
              <div key={status.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <Badge className={getCategoryColor(status.status_category)}>
                  {status.status_code}
                </Badge>
                <div className="flex-1">
                  <h4 className="font-semibold">{status.status_name}</h4>
                  <p className="text-sm text-muted-foreground">{status.description}</p>
                </div>
                {getPortalAccessBadge(status.portal_access)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
