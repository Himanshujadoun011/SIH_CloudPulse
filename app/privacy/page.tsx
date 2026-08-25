'use client';

import React from 'react';
import { TopAppBar } from '@/components/layout/TopAppBar';

export default function PrivacyPage() {
  return (
    <div className="bg-background text-on-background min-h-screen topo-bg flex flex-col font-body-md antialiased">
      <TopAppBar />

      <main className="flex-1 pt-20 pb-16 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-8">
        {/* Header Section */}
        <div className="space-y-3 pt-2">
          <div className="inline-flex items-center gap-1.5 bg-error-container/60 text-on-error-container px-3 py-1 rounded-full font-label-md text-xs font-semibold">
            <span className="material-symbols-outlined text-[16px] text-error">security</span>
            Data is synthetic and aggregated in this hackathon demo.
          </div>
          <h1 className="font-display-lg text-3xl sm:text-4xl lg:text-5xl font-bold text-on-background">
            Privacy Shield Architecture
          </h1>
          <p className="font-body-lg text-base sm:text-lg text-on-surface-variant max-w-3xl leading-relaxed">
            Our systems are designed with privacy as the core foundation, not an afterthought. We utilize mathematical K-anonymity aggregation and synthetic signal modeling to ensure absolute anonymity while maintaining operational intelligence.
          </p>
        </div>

        {/* Data Flow Architecture / Anonymization Pipeline */}
        <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm">
          <h2 className="font-headline-md text-xl sm:text-2xl font-bold mb-6 flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[26px]">account_tree</span>
            Anonymization Pipeline
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            {/* Step 1 */}
            <div className="bg-surface-container-low rounded-2xl p-5 text-center border border-outline-variant/40 hover:-translate-y-1 transition-transform shadow-xs flex flex-col items-center">
              <span className="material-symbols-outlined text-tertiary mb-2 text-[32px]">sensors</span>
              <h3 className="font-headline-sm text-sm font-bold mb-1">Aggregate Signals</h3>
              <p className="font-body-sm text-xs text-on-surface-variant">Raw, localized event data collection.</p>
            </div>

            {/* Step 2 */}
            <div className="bg-surface-container-low rounded-2xl p-5 text-center border border-outline-variant/40 hover:-translate-y-1 transition-transform shadow-xs flex flex-col items-center">
              <span className="material-symbols-outlined text-tertiary mb-2 text-[32px]">update</span>
              <h3 className="font-headline-sm text-sm font-bold mb-1">15m Aggregation</h3>
              <p className="font-body-sm text-xs text-on-surface-variant">Temporal grouping to obscure specifics.</p>
            </div>

            {/* Step 3 */}
            <div className="bg-surface-container-low rounded-2xl p-5 text-center border-2 border-primary hover:-translate-y-1 transition-transform shadow-sm flex flex-col items-center bg-primary-container/5">
              <span className="material-symbols-outlined text-primary mb-2 text-[32px]">group</span>
              <h3 className="font-headline-sm text-sm font-bold mb-1 text-primary">K-anonymity (K&ge;10)</h3>
              <p className="font-body-sm text-xs text-on-surface-variant">Data obscured within clusters of 10+.</p>
            </div>

            {/* Step 4 */}
            <div className="bg-surface-container-low rounded-2xl p-5 text-center border border-outline-variant/40 hover:-translate-y-1 transition-transform shadow-xs flex flex-col items-center">
              <span className="material-symbols-outlined text-tertiary mb-2 text-[32px]">analytics</span>
              <h3 className="font-headline-sm text-sm font-bold mb-1">Risk Prediction</h3>
              <p className="font-body-sm text-xs text-on-surface-variant">AI-driven density estimation.</p>
            </div>

            {/* Step 5 */}
            <div className="bg-primary text-on-primary rounded-2xl p-5 text-center border border-primary shadow-sm hover:-translate-y-1 transition-transform flex flex-col items-center">
              <span className="material-symbols-outlined text-on-primary mb-2 text-[32px] icon-fill">
                verified_user
              </span>
              <h3 className="font-headline-sm text-sm font-bold mb-1">Safe Insight</h3>
              <p className="font-body-sm text-xs text-on-primary/80">Actionable guidance deployed.</p>
            </div>
          </div>
        </section>

        {/* Zero-Trust & Threshold Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Zero Trust Constraints (2 cols) */}
          <section className="lg:col-span-2 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm">
            <h2 className="font-headline-md text-xl sm:text-2xl font-bold mb-2 flex items-center gap-2 text-on-surface">
              <span className="material-symbols-outlined text-primary text-[26px]">block</span>
              Zero-Trust By Design
            </h2>
            <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mb-6 leading-relaxed">
              Our intelligence gathering strictly prohibits the collection of personally identifiable information (PII). We operate on a &apos;Negative Constraint&apos; model, ensuring systemic privacy guarantees.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                <span className="material-symbols-outlined text-tertiary text-[22px] mt-0.5">public_off</span>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">No Browser History</h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">We never inspect personal web or cookie data.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                <span className="material-symbols-outlined text-tertiary text-[22px] mt-0.5">phonelink_erase</span>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">No Device IDs</h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">Persistent hardware identifiers are ignored.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                <span className="material-symbols-outlined text-tertiary text-[22px] mt-0.5">signal_cellular_nodata</span>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">No IMEI / MAC</h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">Network and cellular addresses are barred.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                <span className="material-symbols-outlined text-tertiary text-[22px] mt-0.5">location_off</span>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">No Trajectory Trails</h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">Individual routes and waypoints are never stored.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                <span className="material-symbols-outlined text-tertiary text-[22px] mt-0.5">face_retouching_off</span>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">No Facial Recognition</h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">Biometric and CCTV image processing is out of scope.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                <span className="material-symbols-outlined text-tertiary text-[22px] mt-0.5">person_off</span>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">No User Profiles</h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">We monitor spatial density patterns, not citizens.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Threshold Alert Widget (1 col) */}
          <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm flex flex-col justify-center text-center">
            <div className="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-on-error-container text-[32px]">gpp_bad</span>
            </div>
            <h2 className="font-headline-md text-xl font-bold mb-2 text-on-surface">
              Threshold Alert Protocol
            </h2>
            <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mb-6 leading-relaxed">
              To prevent individual re-identification in sparse datasets, the system enforces mathematical suppression.
            </p>
            <div className="bg-surface-container-low p-4 rounded-2xl border-l-4 border-error text-left">
              <p className="font-headline-sm text-xs font-bold text-error mb-1 uppercase tracking-wider">
                Active Constraint
              </p>
              <p className="font-body-sm text-xs font-semibold text-on-surface">
                Public crowd telemetry is suppressed whenever contributor count &lt; 10.
              </p>
            </div>
          </section>
        </div>

        {/* Anonymization Audit Log */}
        <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm">
          <h2 className="font-headline-md text-xl font-bold mb-4 flex items-center gap-2 text-on-surface">
            <span className="material-symbols-outlined text-primary text-[24px]">history</span>
            Anonymization Verification Audit Log
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-surface-container-highest text-on-surface-variant font-label-md text-xs">
                  <th className="py-3 px-4">Timestamp (UTC)</th>
                  <th className="py-3 px-4">Telemetry Pipeline Stage</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">K-Contributors</th>
                </tr>
              </thead>
              <tbody className="font-body-sm text-xs divide-y divide-surface-container">
                <tr>
                  <td className="py-3 px-4 text-on-surface-variant font-mono">10:45:12 AM</td>
                  <td className="py-3 px-4 text-on-surface">Temporal Aggregation applied to Somnath Zone A</td>
                  <td className="py-3 px-4 text-emerald-600 font-bold">Verified</td>
                  <td className="py-3 px-4 font-mono">142</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-on-surface-variant font-mono">10:46:05 AM</td>
                  <td className="py-3 px-4 text-on-surface">Cluster suppression triggered (Sub-threshold density)</td>
                  <td className="py-3 px-4 text-error font-bold">Suppressed</td>
                  <td className="py-3 px-4 font-mono text-error">8 (Dropped)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-on-surface-variant font-mono">10:47:30 AM</td>
                  <td className="py-3 px-4 text-on-surface">Differential synthetic noise injected to baseline grid</td>
                  <td className="py-3 px-4 text-emerald-600 font-bold">Verified</td>
                  <td className="py-3 px-4 font-mono">210</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
