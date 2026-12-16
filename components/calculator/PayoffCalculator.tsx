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
    <div className="flex h-64 items-center justify-center rounded-2xl bg-[#FBF9F6] text-xs text-[#5C544B] dark:bg-white/[0.04] dark:text-white/75">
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
          <div className="flex items-center justify-between border-b border-[#ECE5DC] pb-4 dark:border-white/10">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
                Balance &amp; Repayment Plan
              </h2>
              <p className="text-xs text-[#6B635A] dark:text-white/60">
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
              className="inline-flex items-center gap-1 rounded-full border border-[#E3DACF] bg-[#FBF9F6] px-2.5 py-1 text-xs font-semibold text-[#6B635A] hover:border-[#C2462A] dark:border-white/15 dark:bg-white/5 dark:text-white/70 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div className="space-y-2">
            <NumberInput
              label="Current Balance"
              prefix={country.currency.symbol}
              value={balance}
              max={country.ranges.balanceMax * 5}
              onChange={setBalance}
            />
            <Slider
              label="Adjust Balance"
              value={balance}
              min={0}
              max={country.ranges.balanceMax}
              step={country.ranges.balanceMax / 100}
              displayValue={fmt(balance)}
              onChange={setBalance}
            />
          </div>

          <NumberInput
            label="Purchase APR"
            suffix="%"
            step={0.1}
            max={99}
            value={apr}
            onChange={setApr}
          />

          <div className="space-y-2">
            <NumberInput
              label="Monthly Payment"
              prefix={country.currency.symbol}
              step={0.01}
              value={payment}
              max={country.ranges.paymentMax * 10}
              onChange={setPayment}
              hint={`First month's interest is ${fmt(result.firstMonthInterest, 2)}`}
            />
            <Slider
              label="Adjust Monthly Payment"
              value={payment}
              min={0}
              max={country.ranges.paymentMax}
              step={Math.max(1, Math.round(country.ranges.paymentMax / 100))}
              displayValue={`${fmt(payment)}/mo`}
              onChange={setPayment}
            />
          </div>

          <div className="space-y-2">
            <NumberInput
              label="Extra Monthly Payment (What-if)"
              prefix={country.currency.symbol}
              value={extraPayment}
              max={country.ranges.paymentMax * 5}
              onChange={setExtraPayment}
            />
            <Slider
              label="Adjust Extra Payment"
              value={extraPayment}
              min={0}
              max={Math.round(country.ranges.paymentMax / 2)}
              step={Math.max(1, Math.round(country.ranges.paymentMax / 100))}
              displayValue={`+${fmt(extraPayment)}/mo`}
              onChange={setExtraPayment}
            />
          </div>
        </Card>

        {/* Right Results + Chart */}
        <Card variant="cream" className="space-y-5 lg:col-span-7">
          {result.warning && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#D99A2B]/50 bg-[#F3E2BF]/60 p-4 text-sm text-[#7A4F0E] dark:bg-[#D99A2B]/15 dark:text-[#F3E2BF]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D99A2B]" />
              <div>
                <p className="font-semibold">Payment Too Low</p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  {result.warning}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#6B635A] dark:text-white/60">
                Time to Debt-Free
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#16130F] dark:text-white">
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
            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#6B635A] dark:text-white/60">
                Total Interest Paid
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#C2462A] dark:text-[#E9876C]">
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
            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#6B635A] dark:text-white/60">
                Total Repaid
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#16130F] dark:text-white">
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
              <div className="flex items-center gap-3 rounded-2xl bg-[#16130F] px-4 py-3.5 text-sm text-white">
                <Zap className="h-5 w-5 shrink-0 text-[#E9876C]" />
                <p>
                  Pay{' '}
                  <strong className="font-semibold text-[#E9876C]">
                    {fmt(result.extraPaymentSavings.extraPayment)} more/month
                  </strong>{' '}
                  {result.isPayoffPossible ? (
                    <>
                      to save{' '}
                      <strong className="font-semibold text-[#E9876C]">
                        {fmt(result.extraPaymentSavings.interestSaved)}
                      </strong>{' '}
                      in interest and become debt-free{' '}
                      <strong className="font-semibold">
                        {result.extraPaymentSavings.monthsSaved} months
                      </strong>{' '}
                      sooner!
                    </>
                  ) : (
                    <>
                      to pay off the balance in{' '}
                      <strong className="font-semibold">
                        {result.extraPaymentSavings.monthsWithExtra} months
                      </strong>{' '}
                      ({fmt(result.extraPaymentSavings.totalInterestWithExtra)}{' '}
                      total interest).
                    </>
                  )}
                </p>
              </div>
            )}

          <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <PayoffChart
              schedule={result.schedule}
              scheduleWithExtra={result.extraPaymentSavings?.scheduleWithExtra}
              locale={country.currency.locale}
              currencyCode={country.currency.code}
            />
          </div>
        </Card>
      </div>

      {result.schedule.length > 0 && (
        <Card padding="sm">
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="flex min-h-[44px] w-full items-center justify-between px-3 py-2 text-sm font-semibold text-[#16130F] dark:text-white cursor-pointer"
          >
            <span>
              Month-by-Month Amortization Schedule ({result.schedule.length}{' '}
              months)
            </span>
            {showTable ? (
              <ChevronUp className="h-4 w-4 text-[#C2462A]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#C2462A]" />
            )}
          </button>

          {showTable && (
            <div className="mt-3 space-y-1.5">
              <p className="px-1 text-xs text-[#5C544B] sm:hidden dark:text-white/65">
                Swipe horizontally to view all columns →
              </p>
              <div className="max-h-96 overflow-x-auto overflow-y-auto rounded-2xl border border-[#ECE5DC] dark:border-white/10">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="sticky top-0 bg-[#F4F1EC] text-[#6B635A] dark:bg-[#16130F] dark:text-white/70">
                  <tr>
                    <th className="px-3 py-2.5">Month</th>
                    <th className="px-3 py-2.5">Start Balance</th>
                    <th className="px-3 py-2.5">Payment</th>
                    <th className="px-3 py-2.5">Principal</th>
                    <th className="px-3 py-2.5">Interest</th>
                    <th className="px-3 py-2.5">End Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE5DC] dark:divide-white/10">
                  {result.schedule.map((row) => (
                    <tr
                      key={row.month}
                      className="hover:bg-[#FBF9F6] dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-3 py-2 font-medium">{row.month}</td>
                      <td className="px-3 py-2">{fmt(row.startingBalance, 2)}</td>
                      <td className="px-3 py-2">{fmt(row.payment, 2)}</td>
                      <td className="px-3 py-2 font-medium text-[#16130F] dark:text-white">
                        {fmt(row.principal, 2)}
                      </td>
                      <td className="px-3 py-2 text-[#C2462A] dark:text-[#E9876C]">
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
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
