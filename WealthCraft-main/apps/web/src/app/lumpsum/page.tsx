"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { calculateLumpsum } from "@wealthcraft/financial-engine";
import { formatCompactCurrency } from "@/lib/formatters";
import { SIPChart } from "@/components/charts/SIPChart";
import { Card, CardContent } from "@/components/ui/card";
import { SliderInput } from "@/components/ui/slider-input";

const lumpsumSchema = z.object({
    principal: z.number().min(1000).max(100000000),
    annualReturnRate: z.number().min(0.1).max(50),
    timePeriodYears: z.number().min(1).max(50),
});

function ResultCard({ title, amount, color }: { title: string, amount: number, color: string }) {
    return (
        <div className="glass-card rounded-xl p-5 border-l-4" style={{ borderLeftColor: color }}>
            <p className="text-sm text-muted-foreground font-medium mb-1">{title}</p>
            <p className="text-2xl font-mono font-bold text-foreground">{formatCompactCurrency(amount)}</p>
        </div>
    );
}

export default function LumpsumPage() {
    const formLump = useForm({
        resolver: zodResolver(lumpsumSchema),
        defaultValues: { principal: 500000, annualReturnRate: 12, timePeriodYears: 10 },
    });
    const lumpVals = formLump.watch();
    const lumpRes = calculateLumpsum(lumpVals);

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto w-full">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h1 className="text-3xl font-heading font-bold text-foreground">Lumpsum Calculator</h1>
                <p className="text-muted-foreground mt-2">Estimate returns on one-time investments over your exact time horizon.</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-4">
                    <Card className="glass-card border-brand-surfaceBorder">
                        <CardContent className="pt-6 space-y-6">
                            <SliderInput
                                label="Total Investment"
                                symbol="₹"
                                min={10000} max={10000000} step={10000}
                                value={lumpVals.principal}
                                onChange={(val) => formLump.setValue('principal', val)}
                            />
                            <SliderInput
                                label="Expected Return Rate"
                                suffix="%"
                                min={0.1} max={30} step={0.1}
                                value={lumpVals.annualReturnRate}
                                onChange={(val) => formLump.setValue('annualReturnRate', val)}
                            />
                            <SliderInput
                                label="Time Period"
                                suffix="Yrs"
                                min={1} max={40} step={1}
                                value={lumpVals.timePeriodYears}
                                onChange={(val) => formLump.setValue('timePeriodYears', val)}
                            />
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <ResultCard title="Invested Amount" amount={lumpRes.investedAmount} color="#3B82F6" />
                        <ResultCard title="Est. Returns" amount={lumpRes.estimatedReturns} color="#10B981" />
                        <ResultCard title="Total Value" amount={lumpRes.totalValue} color="#F5A623" />
                    </div>

                    <Card className="glass-card border-brand-surfaceBorder">
                        <CardContent className="pt-6">
                            <h3 className="font-heading font-semibold mb-6 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-brand-gold" />
                                Wealth Accumulation Over Time
                            </h3>
                            <SIPChart data={lumpRes.yearlyBreakdown} />
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
