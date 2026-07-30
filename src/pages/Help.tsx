import { HelpCircle, Book, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const FAQS = [
  { q: 'How do I add an expense?', a: 'Go to Dashboard or All Expenses, click "Add Expense", fill in the amount, category, subcategory, date and payment mode, then click Save.' },
  { q: 'How is my account balance calculated?', a: 'Your account balance is manually set in Settings. Update it regularly to keep your net worth accurate.' },
  { q: 'Can I set a monthly budget?', a: 'Yes! Go to Analytics → Budget Manager. Select a category, enter your monthly budget amount, and click the + button.' },
  { q: 'How does the AI Assistant work?', a: 'The AI Assistant analyzes your actual stored financial data to answer questions. It doesn\'t use external AI services — all analysis is based on your real records.' },
  { q: 'Is my data saved permanently?', a: 'Your data is stored in your browser\'s localStorage. It persists between sessions but will be lost if you clear browser data.' },
  { q: 'How do I track recurring bills?', a: 'Use the Bill & Subscription section. Add each subscription with its name, amount, billing cycle, and next renewal date.' },
  { q: 'How do I add funds to a goal?', a: 'Go to Goals, find your goal, click "Add Funds", enter the amount you\'ve saved towards that goal, and click Add.' },
  { q: 'Can I export my financial data?', a: 'Yes! Go to Settings → Data & Privacy → Export Data to download all your data as a JSON file.' },
];

export default function Help() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="bg-card rounded-2xl p-6 card-shadow">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <HelpCircle size={20} className="text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-base">Help Center</h2>
            <p className="text-sm text-muted-foreground">Frequently asked questions and guides</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {[
            { icon: Book, label: 'Getting Started', desc: 'Learn the basics of FinTrack' },
            { icon: HelpCircle, label: 'FAQs', desc: 'Common questions answered' },
            { icon: Mail, label: 'Contact Support', desc: 'contact@onspace.ai' },
          ].map(item => (
            <div key={item.label} className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
              <item.icon size={20} className="text-primary mb-2" />
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>

        <h3 className="font-semibold text-sm mb-4">Frequently Asked Questions</h3>
        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div key={i} className="border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-accent/50 transition-colors"
              >
                <span className="text-sm font-medium">{faq.q}</span>
                {openFaq === i ? <ChevronUp size={15} className="text-muted-foreground flex-shrink-0" /> : <ChevronDown size={15} className="text-muted-foreground flex-shrink-0" />}
              </button>
              {openFaq === i && (
                <div className="px-4 pb-3 text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
        <p className="text-sm font-semibold text-primary mb-1">Still need help?</p>
        <p className="text-xs text-muted-foreground">
          Contact us at <a href="mailto:contact@onspace.ai" className="text-primary hover:underline font-medium">contact@onspace.ai</a>
        </p>
      </div>
    </div>
  );
}
