import { ScrollText, ClipboardList, FileText, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function CLRAFormsPage() {
  const navigate = useNavigate();

  const forms = [
    {
      id: "xvi",
      title: "Form XVI - Muster Roll",
      description: "Daily attendance register for contract workers",
      icon: ClipboardList,
      path: "/clra/muster-roll",
    },
    {
      id: "xvii",
      title: "Form XVII - Register of Wages",
      description: "Wage register with earnings and deductions",
      icon: FileText,
      path: "/clra/wages-register",
    },
    {
      id: "license",
      title: "Form V - Contractor License",
      description: "Principal employer certificates for contractors",
      icon: Award,
      path: "/clra/licenses",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CLRA Statutory Forms</h1>
          <p className="text-slate-600">
            Contract Labour (Regulation and Abolition) Act, 1970 - Maharashtra Rules, 1971
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {forms.map((form) => (
          <Card key={form.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(form.path)}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <form.icon className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">{form.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">{form.description}</CardDescription>
              <Button variant="ghost" className="mt-4 w-full" size="sm">
                Open Form
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <ScrollText className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-amber-900">Compliance Notice</h3>
              <p className="text-sm text-amber-700 mt-1">
                All statutory forms must be maintained and displayed at the work site as per 
                CLRA regulations. Forms must be preserved for 12 months from the date of last entry.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
