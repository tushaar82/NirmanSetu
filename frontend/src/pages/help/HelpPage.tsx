import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  HelpCircle,
  Search,
  Book,
  Video,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  ChevronRight,
  ExternalLink,
  Play,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface Guide {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video';
  duration: string;
  category: string;
}

const faqs: FAQ[] = [
  {
    id: '1',
    question: 'How do I add a new worker to the system?',
    answer: 'Navigate to Labour > Workers and click the "Add Worker" button. Fill in the required details including name, Aadhaar number, bank details, and emergency contact. Once submitted, the worker will be registered in the system.',
    category: 'Workers',
  },
  {
    id: '2',
    question: 'How do I mark attendance for multiple workers?',
    answer: 'Go to Labour > Attendance. Select the date and site, then use the bulk attendance grid to mark present/absent for multiple workers at once. You can also upload attendance via Excel.',
    category: 'Attendance',
  },
  {
    id: '3',
    question: 'What is the process for filing QPR (Quarterly Progress Report)?',
    answer: 'Navigate to RERA > QPR Filing. Select the project and quarter, then fill in the progress details, financial information, and upload required documents. Review and submit for approval.',
    category: 'RERA',
  },
  {
    id: '4',
    question: 'How do I generate wage calculations?',
    answer: 'Go to Labour > Wages. Select the date range and workers, then click "Calculate Wages". The system will compute wages based on attendance, overtime, and deductions. You can then export the report.',
    category: 'Wages',
  },
  {
    id: '5',
    question: 'How can I track project expenses?',
    answer: 'Use the Financial Hub to view all project expenses. You can filter by date range, category, and project. Export detailed reports for accounting purposes.',
    category: 'Financial',
  },
  {
    id: '6',
    question: 'What should I do if I encounter a system error?',
    answer: 'First, try refreshing the page. If the issue persists, clear your browser cache and cookies. If problems continue, contact support using the form below or call our helpline.',
    category: 'Technical',
  },
];

const guides: Guide[] = [
  {
    id: '1',
    title: 'Getting Started with NirmanSetu',
    description: 'Learn the basics of navigating and using the platform',
    type: 'video',
    duration: '5 min',
    category: 'Getting Started',
  },
  {
    id: '2',
    title: 'Worker Management Guide',
    description: 'Complete guide to adding, editing, and managing workers',
    type: 'article',
    duration: '10 min read',
    category: 'Workers',
  },
  {
    id: '3',
    title: 'Attendance Tracking Tutorial',
    description: 'Step-by-step tutorial on marking and managing attendance',
    type: 'video',
    duration: '8 min',
    category: 'Attendance',
  },
  {
    id: '4',
    title: 'RERA Compliance Manual',
    description: 'Understanding RERA requirements and filing procedures',
    type: 'article',
    duration: '15 min read',
    category: 'Compliance',
  },
  {
    id: '5',
    title: 'Financial Reporting Guide',
    description: 'How to generate and analyze financial reports',
    type: 'video',
    duration: '12 min',
    category: 'Financial',
  },
  {
    id: '6',
    title: 'Safety Protocol Documentation',
    description: 'Best practices for incident reporting and safety compliance',
    type: 'article',
    duration: '8 min read',
    category: 'Safety',
  },
];

export function HelpPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredGuides = guides.filter((guide) => {
    const matchesSearch =
      guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || guide.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(faqs.map((f) => f.category)))];

  const handleContactSupport = () => {
    toast.success('Support request submitted. We will contact you shortly.');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center justify-center gap-2">
          <HelpCircle className="w-6 h-6" />
          Help & Support
        </h1>
        <p className="text-slate-500 mt-2">
          Find answers, guides, and get support for NirmanSetu
        </p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Search for help articles, guides, or FAQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-12 text-lg"
          />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Book className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-slate-900">Documentation</p>
              <p className="text-sm text-slate-500">Browse all guides</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Video className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="font-medium text-slate-900">Video Tutorials</p>
              <p className="text-sm text-slate-500">Watch and learn</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <MessageCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-slate-900">Live Chat</p>
              <p className="text-sm text-slate-500">Chat with support</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-amber-100 rounded-lg">
              <Phone className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-slate-900">Call Support</p>
              <p className="text-sm text-slate-500">+91 1800-123-4567</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(category)}
          >
            {category === 'all' ? 'All Topics' : category}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* FAQs Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="border rounded-lg p-4 cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() =>
                  setExpandedFaq(expandedFaq === faq.id ? null : faq.id)
                }
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {faq.category}
                      </Badge>
                    </div>
                    <p className="font-medium text-slate-900">{faq.question}</p>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 text-slate-400 transition-transform ${
                      expandedFaq === faq.id ? 'rotate-90' : ''
                    }`}
                  />
                </div>
                {expandedFaq === faq.id && (
                  <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
            {filteredFaqs.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <HelpCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No FAQs found matching your search</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Guides Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Book className="w-5 h-5" />
              Guides & Tutorials
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredGuides.map((guide) => (
              <div
                key={guide.id}
                className="flex items-start gap-4 p-4 border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div
                  className={`p-3 rounded-lg ${
                    guide.type === 'video'
                      ? 'bg-purple-100'
                      : 'bg-blue-100'
                  }`}
                >
                  {guide.type === 'video' ? (
                    <Play className="w-5 h-5 text-purple-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary" className="text-xs">
                      {guide.category}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {guide.duration}
                    </span>
                  </div>
                  <p className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                    {guide.title}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {guide.description}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
            {filteredGuides.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Book className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No guides found matching your search</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Contact Support */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Support</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Phone className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Phone Support</p>
                  <p className="text-sm text-slate-500">+91 1800-123-4567</p>
                  <p className="text-xs text-slate-400">Mon-Sat, 9AM-6PM IST</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Email Support</p>
                  <p className="text-sm text-slate-500">support@nirmansetu.com</p>
                  <p className="text-xs text-slate-400">24/7 response within 4 hours</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Priority Support</p>
                  <p className="text-sm text-slate-500">Available for Enterprise plans</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <Input placeholder="Your Name" />
              <Input placeholder="Email Address" type="email" />
              <Input placeholder="Subject" />
              <textarea
                className="w-full min-h-[100px] p-3 border rounded-md resize-none"
                placeholder="Describe your issue or question..."
              />
              <Button onClick={handleContactSupport} className="w-full">
                <MessageCircle className="w-4 h-4 mr-2" />
                Submit Request
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
