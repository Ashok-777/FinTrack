import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { generateId, formatCurrency, getCurrentMonthStr, getMonthlyExpenses, getMonthlyIncome, getCategoryExpenses, getTotalInvestments } from '@/lib/storage';
import { cn } from '@/lib/utils';
import type { AIMessage } from '@/types/finance';

const QUICK_QUESTIONS = [
  "Where did I spend the most this month?",
  "What is my current savings rate?",
  "How much have I spent on food this month?",
  "Show me my top 3 expense categories",
  "What are my active subscriptions?",
  "How are my investments performing?",
  "What is my total net worth?",
  "Am I on track with my financial goals?",
];

function generateAIResponse(question: string, store: ReturnType<typeof useFinanceStore>['store']): string {
  const q = question.toLowerCase();
  const currentMonth = getCurrentMonthStr();
  const thisMonthExp = getMonthlyExpenses(store.expenses, currentMonth);
  const thisMonthInc = getMonthlyIncome(store.incomes, currentMonth);
  const categoryExp = getCategoryExpenses(store.expenses, currentMonth);
  const savingsRate = thisMonthInc > 0 ? ((thisMonthInc - thisMonthExp) / thisMonthInc) * 100 : 0;
  const totalInv = getTotalInvestments(store.investments);

  const sortedCategories = Object.entries(categoryExp).sort((a, b) => b[1] - a[1]);
  const topCat = sortedCategories[0];

  // No data guard
  if (store.expenses.length === 0 && store.incomes.length === 0) {
    return "I don't have any financial data to analyze yet. Please start adding your expenses, income, and other financial records. Once you do, I can provide personalized insights and answer questions about your finances.";
  }

  // Spending most
  if (q.includes('most') && (q.includes('spend') || q.includes('spent'))) {
    if (!topCat) return "You haven't recorded any expenses this month yet.";
    const breakdown = sortedCategories.slice(0, 3).map(([cat, amt], i) => `${i + 1}. **${cat}** — ${formatCurrency(amt)}`).join('\n');
    return `This month, your highest spending category is **${topCat[0]}** at ${formatCurrency(topCat[1])}.\n\nTop 3 categories:\n${breakdown}\n\nTotal expenses this month: ${formatCurrency(thisMonthExp)}`;
  }

  // Savings rate
  if (q.includes('saving') && (q.includes('rate') || q.includes('%'))) {
    if (thisMonthInc === 0) return "I don't have any income data for this month. Please add your income records to calculate your savings rate.";
    const savings = thisMonthInc - thisMonthExp;
    const status = savingsRate >= 20 ? "Excellent! You're saving more than 20% which is a great financial habit." : savingsRate >= 10 ? "Good start, but try to increase savings to at least 20% of income." : "Your savings rate is low. Consider reviewing your expenses to find areas to cut back.";
    return `Your current savings rate this month is **${savingsRate.toFixed(1)}%**.\n\n• Income: ${formatCurrency(thisMonthInc)}\n• Expenses: ${formatCurrency(thisMonthExp)}\n• Net Savings: ${formatCurrency(savings)}\n\n${status}`;
  }

  // Food spending
  if (q.includes('food') || q.includes('grocery') || q.includes('groceries')) {
    const foodAmt = (categoryExp['Food & Grocery'] ?? 0);
    if (foodAmt === 0) return "You haven't recorded any Food & Grocery expenses this month.";
    const pct = thisMonthExp > 0 ? (foodAmt / thisMonthExp) * 100 : 0;
    return `This month, you've spent **${formatCurrency(foodAmt)}** on Food & Grocery, which is **${pct.toFixed(1)}%** of your total expenses (${formatCurrency(thisMonthExp)}).`;
  }

  // Top categories
  if ((q.includes('top') || q.includes('biggest')) && q.includes('categor')) {
    if (sortedCategories.length === 0) return "No expense categories recorded this month.";
    const top = sortedCategories.slice(0, 3);
    return `Your top expense categories this month:\n\n${top.map(([cat, amt], i) => `${i + 1}. **${cat}**: ${formatCurrency(amt)}`).join('\n')}\n\nTotal this month: ${formatCurrency(thisMonthExp)}`;
  }

  // Subscriptions
  if (q.includes('subscription') || q.includes('subscriptions')) {
    const active = store.subscriptions.filter(s => s.isActive);
    if (active.length === 0) return "You don't have any active subscriptions recorded.";
    const monthly = active.reduce((s, sub) => {
      if (sub.billingCycle === 'monthly') return s + sub.amount;
      if (sub.billingCycle === 'yearly') return s + sub.amount / 12;
      return s;
    }, 0);
    return `You have **${active.length} active subscription(s)**:\n\n${active.map(s => `• ${s.name} — ${formatCurrency(s.amount)}/${s.billingCycle}`).join('\n')}\n\nEstimated monthly cost: **${formatCurrency(monthly)}**`;
  }

  // Investments
  if (q.includes('invest') || q.includes('portfolio') || q.includes('performing')) {
    if (store.investments.length === 0) return "No investment records found. Add your investments to track your portfolio performance.";
    const totalInvested = store.investments.reduce((s, i) => s + i.investedAmount, 0);
    const gains = totalInv - totalInvested;
    const gainsP = totalInvested > 0 ? (gains / totalInvested) * 100 : 0;
    return `Your investment portfolio:\n\n• Total Invested: ${formatCurrency(totalInvested)}\n• Current Value: ${formatCurrency(totalInv)}\n• Unrealized Gain/Loss: ${gains >= 0 ? '+' : ''}${formatCurrency(gains)} (${gainsP.toFixed(2)}%)\n\nYou have ${store.investments.length} investment(s) across different asset classes.`;
  }

  // Net worth
  if (q.includes('net worth') || q.includes('worth')) {
    const netWorth = store.profile.accountBalance + store.profile.savingsBalance + totalInv;
    return `Your estimated net worth:\n\n• Account Balance: ${formatCurrency(store.profile.accountBalance)}\n• Savings: ${formatCurrency(store.profile.savingsBalance)}\n• Investments: ${formatCurrency(totalInv)}\n\n**Total Net Worth: ${formatCurrency(netWorth)}**\n\nNote: This doesn't include any liabilities (loans, credit card dues). Update your account balance in Settings.`;
  }

  // Goals
  if (q.includes('goal') || q.includes('goals') || q.includes('track')) {
    if (store.goals.length === 0) return "You haven't set any financial goals yet. Go to Goals to create your first goal!";
    const completed = store.goals.filter(g => g.currentAmount >= g.targetAmount).length;
    const goalSummary = store.goals.map(g => {
      const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
      return `• ${g.name}: ${pct.toFixed(0)}% (${formatCurrency(g.currentAmount)} / ${formatCurrency(g.targetAmount)})`;
    }).join('\n');
    return `You have **${store.goals.length} financial goal(s)**, ${completed} completed:\n\n${goalSummary}`;
  }

  // Can I afford (₹ amount mentioned)
  const affordMatch = question.match(/(?:afford|buy|purchase).*?₹\s*([\d,]+)/i) || question.match(/₹\s*([\d,]+).*?(?:afford|buy)/i);
  if (affordMatch) {
    const targetAmt = Number(affordMatch[1].replace(/,/g, ''));
    const monthlySavings = Math.max(0, thisMonthInc - thisMonthExp);
    if (monthlySavings <= 0) return `You're currently spending more than your income this month, so purchasing ₹${targetAmt.toLocaleString('en-IN')} would require dipping into savings or taking a loan.`;
    const months = Math.ceil(targetAmt / monthlySavings);
    return `To buy something worth **₹${targetAmt.toLocaleString('en-IN')}**:\n\n• Your current monthly savings: ${formatCurrency(monthlySavings)}\n• Time to save: approximately **${months} month${months !== 1 ? 's' : ''}**\n\nThis assumes your current income/expense pattern continues. If you have existing savings, you may be able to afford it sooner.`;
  }

  // Reduce food by %
  const reduceMatch = question.match(/reduce.*?(\d+)%/i);
  if (reduceMatch && (q.includes('food') || q.includes('save') || q.includes('saving'))) {
    const pct = Number(reduceMatch[1]);
    const foodAmt = categoryExp['Food & Grocery'] ?? 0;
    const saving = foodAmt * (pct / 100);
    return `If you reduce your Food & Grocery spending by **${pct}%**:\n\n• Current food spending: ${formatCurrency(foodAmt)}\n• Monthly savings: **+${formatCurrency(saving)}**\n• New food budget: ${formatCurrency(foodAmt - saving)}\n\nOver 12 months, that would be **${formatCurrency(saving * 12)}** in additional savings!`;
  }

  // Budget suggestion
  if (q.includes('budget') && (q.includes('suggest') || q.includes('creat') || q.includes('based on') || q.includes('recommend'))) {
    if (store.expenses.length < 3) return "I need more expense data to suggest a budget. Please add at least a few expenses first.";
    const suggestions = sortedCategories.slice(0, 5).map(([cat, amt]) => `• ${cat}: ${formatCurrency(Math.ceil(amt * 1.1))}/month (10% buffer above current spending)`).join('\n');
    return `Based on your spending habits, here's a suggested monthly budget:\n\n${suggestions}\n\nThese figures are based on your current spending with a 10% buffer. You can set these budgets in the Analytics page.`;
  }

  // Summary
  if (q.includes('summary') || q.includes('overview') || q.includes('how am i') || q.includes('financial health')) {
    const savings = thisMonthInc - thisMonthExp;
    return `Here's your financial summary for this month:\n\n• 💰 Income: ${formatCurrency(thisMonthInc)}\n• 💸 Expenses: ${formatCurrency(thisMonthExp)}\n• 💵 Net Savings: ${formatCurrency(savings)}\n• 📊 Savings Rate: ${savingsRate.toFixed(1)}%\n• 🏦 Investments: ${formatCurrency(totalInv)}\n• 🎯 Goals: ${store.goals.length} active\n• 🔄 Subscriptions: ${store.subscriptions.filter(s => s.isActive).length} active\n\n${savings > 0 ? "You're in a positive savings position this month. Keep it up!" : "You're spending more than you earn this month. Review your expenses."}`;
  }

  return `I can help you analyze your financial data. Here are some things you can ask me:\n\n• "Where did I spend the most this month?"\n• "What is my savings rate?"\n• "Can I afford ₹50,000?"\n• "How are my investments performing?"\n• "Show me my top expense categories"\n• "Am I on track with my goals?"\n\nJust type your question and I'll analyze your actual financial data to give you a personalized answer.`;
}

export default function AIAssistant() {
  const { store } = useFinanceStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [store.aiChats, isTyping]);

  const handleSend = async (question?: string) => {
    const text = (question ?? input).trim();
    if (!text) return;
    setInput('');

    const userMsg: AIMessage = { id: generateId(), role: 'user', content: text, timestamp: new Date().toISOString() };
    dispatchUpdate(s => ({ ...s, aiChats: [...s.aiChats, userMsg].slice(-100) }));

    setIsTyping(true);
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));

    const response = generateAIResponse(text, store);
    const aiMsg: AIMessage = { id: generateId(), role: 'assistant', content: response, timestamp: new Date().toISOString() };
    dispatchUpdate(s => ({ ...s, aiChats: [...s.aiChats, aiMsg].slice(-100) }));
    setIsTyping(false);
  };

  const handleClear = () => {
    dispatchUpdate(s => ({ ...s, aiChats: [] }));
  };

  const formatMessage = (text: string) => {
    return text.split('\n').map((line, i) => {
      const boldLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return <p key={i} className={line === '' ? 'mb-1' : 'mb-0.5'} dangerouslySetInnerHTML={{ __html: boldLine || '&nbsp;' }} />;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[800px]">
      <div className="bg-card rounded-2xl card-shadow flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Sparkles size={17} className="text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-sm">AI Financial Assistant</h2>
              <p className="text-[11px] text-muted-foreground">Powered by your real financial data</p>
            </div>
          </div>
          {store.aiChats.length > 0 && (
            <Button variant="ghost" size="sm" onClick={handleClear} className="text-xs gap-1.5 h-7 text-muted-foreground">
              <Trash2 size={12} /> Clear
            </Button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 space-y-4">
          {store.aiChats.length === 0 && (
            <div className="flex flex-col items-center text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Bot size={28} className="text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-1.5">Ask me about your finances</h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-6 leading-relaxed">
                I analyze your actual financial data to answer questions about spending, savings, investments, and goals.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {QUICK_QUESTIONS.map(q => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    className="text-left text-xs p-3 rounded-xl bg-muted hover:bg-accent transition-colors font-medium text-foreground"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {store.aiChats.map(msg => (
            <div key={msg.id} className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles size={13} className="text-white" />
                </div>
              )}
              <div className={cn(
                'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                  : 'bg-muted text-foreground rounded-bl-sm'
              )}>
                {formatMessage(msg.content)}
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User size={13} />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-xl bg-primary flex items-center justify-center">
                <Sparkles size={13} className="text-white" />
              </div>
              <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-5">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-5 py-4 border-t border-border flex-shrink-0">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Ask about your finances..."
              className="flex-1 text-sm"
              disabled={isTyping}
            />
            <Button onClick={() => handleSend()} disabled={!input.trim() || isTyping} size="icon" className="flex-shrink-0">
              {isTyping ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">
            Analyzes your actual stored data • Not regulated financial advice
          </p>
        </div>
      </div>
    </div>
  );
}
