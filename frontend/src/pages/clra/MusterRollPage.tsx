import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ClraFormsManager } from "@/components/clra";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardList } from "lucide-react";

export function MusterRollPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProject, setSelectedProject] = useState(searchParams.get("project") || "demo-project");

  // Mock projects - in real app, fetch from API
  const projects = [
    { id: "demo-project", name: "Sunshine Residency Phase 1" },
    { id: "project-2", name: "Green Valley Complex" },
    { id: "project-3", name: "Metro Heights" },
  ];

  const handleProjectChange = (value: string) => {
    setSelectedProject(value);
    setSearchParams({ project: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ClipboardList className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Form XVI - Muster Roll</h1>
            <p className="text-slate-600">Daily attendance register for contract workers</p>
          </div>
        </div>
        
        <Card className="w-full md:w-72">
          <CardContent className="pt-4">
            <Select value={selectedProject} onValueChange={handleProjectChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select Project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <ClraFormsManager projectId={selectedProject} />
    </div>
  );
}
