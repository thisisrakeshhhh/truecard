'use client';

import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Zap,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { Slider } from '@/components/ui/Slider';
import type { CountryConfig } from '@/data/countries';
import { calculatePayoff } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';

const PayoffChart = dynamic(() => import('./PayoffChart'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-xl bg-slate-100/50 text-xs text-slate-400 dark:bg-slate-900/40">
      Loading payoff chart…
    </div>
  ),
});

export function PayoffCalculator({ country }: { country: CountryConfig }) {
  const [balance, setBalance] = useState(country.payoffDefaults.balance);
  const [apr, setApr] = useState(country.payoffDefaults.apr);
  const [payment, setPayment] = useState(country.payoffDefaults.payment);
  const [extraPayment, setExtraPayment] = useState(
    country.payoffDefaults.extraPayment,
  );
  const [showTable, setShowTable] = useState(false);

  const result = useMemo(
    () => calculatePayoff({ balance, apr, payment, extraPayment }),
    [balance, apr, payment, extraPayment],
  );

  const fmt = (n: number, decimals = 0) =>
    formatCurrency(n, country.currency.locale, country.currency.code, decimals);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Inputs */}
        <Card className="space-y-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Balance &amp; Repayment Plan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulate month-by-month debt payoff
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBalance(country.payoffDefaults.balance);
                setApr(country.payoffDefaults.apr);
                setPayment(country.payoffDefaults.payment);
                setExtraPayment(country.payoffDefaults.extraPayment);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <Slider
            label="Current Balance"
            value={balance}
            min={0}
            max={country.ranges.balanceMax}
            step={country.ranges.balanceMax / 100}
            displayValue={fmt(balance)}
            onChange={setBalance}
          />

          <NumberInput
            label="Purchase APR"
            suffix="%"
            step={0.1}
            max={99}
            value={apr}
            onChange={setApr}
          />

          <Slider
            label="Monthly Payment"
            value={payment}
            min={0}
            max={country.ranges.paymentMax}
            step={Math.max(1, Math.round(country.ranges.paymentMax / 100))}
            displayValue={`${fmt(payment)}/mo`}
            hint={`First month's interest is ${fmt(result.firstMonthInterest, 2)}`}
            onChange={setPayment}
          />

          <Slider
            label="Extra Monthly Payment (What-if)"
            value={extraPayment}
            min={0}
            max={Math.round(country.ranges.paymentMax / 2)}
            step={Math.max(1, Math.round(country.ranges.paymentMax / 100))}
            displayValue={`+${fmt(extraPayment)}/mo`}
            onChange={setExtraPayment}
          />
        </Card>

        {/* Right Results + Chart */}
        <Card glow="teal" className="space-y-5 lg:col-span-7">
          {result.warning && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div>
                <p className="font-semibold">Payment Too Low</p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  {result.warning}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Time to Debt-Free
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {result.isPayoffPossible ? (
                  <AnimatedNumber
                    value={result.months}
                    formatter={(n) => `${Math.round(n)} mo`}
                  />
                ) : (
                  'Never'
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Interest Paid
              </p>
              <p className="mt-1 text-xl font-bold text-rose-500">
                {result.isPayoffPossible ? (
                  <AnimatedNumber
                    value={result.totalInterest}
                    formatter={(n) => fmt(n)}
                  />
                ) : (
                  '∞'
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Repaid
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {result.isPayoffPossible ? (
                  <AnimatedNumber
                    value={result.totalPaid}
                    formatter={(n) => fmt(n)}
                  />
                ) : (
                  '∞'
                )}
              </p>
            </div>
          </div>

          {result.extraPaymentSavings &&
            result.extraPaymentSavings.isPayoffPossible && (
              <div className="flex items-center gap-3 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-sm text-teal-800 dark:text-teal-200">
                <Zap className="h-5 w-5 shrink-0 text-teal-500" />
                <p>
                  Pay{' '}
                  <strong className="font-bold">
                    {fmt(result.extraPaymentSavings.extraPayment)} more/month
                  </strong>{' '}
                  {result.isPayoffPossible ? (
                    <>
                      to save{' '}
                      <strong className="font-bold">
                        {fmt(result.extraPaymentSavings.interestSaved)}
                      </strong>{' '}
                      in interest and become debt-free{' '}
                      <strong className="font-bold">
                        {result.extraPaymentSavings.monthsSaved} months
                      </strong>{' '}
                      sooner!
                    </>
                  ) : (
                    <>
                      to pay off the balance in{' '}
                      <strong className="font-bold">
                        {result.extraPaymentSavings.monthsWithExtra} months
                      </strong>{' '}
                      ({fmt(result.extraPaymentSavings.totalInterestWithExtra)}{' '}
                      total interest).
                    </>
                  )}
                </p>
              </div>
            )}

          <PayoffChart
            schedule={result.schedule}
            scheduleWithExtra={result.extraPaymentSavings?.scheduleWithExtra}
            locale={country.currency.locale}
            currencyCode={country.currency.code}
          />
        </Card>
      </div>

      {/* Collapsible Month-by-Month Schedule */}
      {result.schedule.length > 0 && (
        <Card padding="sm">
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="flex w-full items-center justify-between px-2 py-2 text-sm font-semibold text-slate-900 dark:text-white cursor-pointer"
          >
            <span>
              Month-by-Month Amortization Schedule ({result.schedule.length}{' '}
              months)
            </span>
            {showTable ? (
              <ChevronUp className="h-4 w-4 text-teal-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-teal-500" />
            )}
          </button>

          {showTable && (
            <div className="mt-3 max-h-96 overflow-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="sticky top-0 bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <tr>
                    <th className="px-3 py-2.5">Month</th>
                    <th className="px-3 py-2.5">Start Balance</th>
                    <th className="px-3 py-2.5">Payment</th>
                    <th className="px-3 py-2.5">Principal</th>
                    <th className="px-3 py-2.5">Interest</th>
                    <th className="px-3 py-2.5">End Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                  {result.schedule.map((row) => (
                    <tr
                      key={row.month}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                    >
                      <td className="px-3 py-2 font-medium">{row.month}</td>
                      <td className="px-3 py-2">{fmt(row.startingBalance, 2)}</td>
                      <td className="px-3 py-2">{fmt(row.payment, 2)}</td>
                      <td className="px-3 py-2 text-teal-600 dark:text-teal-400">
                        {fmt(row.principal, 2)}
                      </td>
                      <td className="px-3 py-2 text-rose-500">
                        {fmt(row.interest, 2)}
                      </td>
                      <td className="px-3 py-2 font-semibold">
                        {fmt(row.endingBalance, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
