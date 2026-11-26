'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ManualItemLine {
  productId: string;
  productName: string;
  quantity: number;
  sku?: string | null;
  weightGrams?: number | string | null;
}

interface ManualItemsListProps {
  dispensaryName: string;
  lines: ManualItemLine[];
}

export function ManualItemsList({ dispensaryName, lines }: ManualItemsListProps) {
  const [copied, setCopied] = useState(false);

  const formattedText = lines
    .map((l) => {
      const parts = [`${l.productName} × ${l.quantity}`];
      if (l.weightGrams) parts.push(`(${l.weightGrams}g)`);
      if (l.sku) parts.push(`[SKU: ${l.sku}]`);
      return parts.join(' ');
    })
    .join('\n');

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(formattedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  return (
    <div className="rounded-xl bg-secondary/50 border border-border p-3.5 text-xs space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold text-foreground">
          Items to add on {dispensaryName}&apos;s site
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2.5 text-[11px] font-medium border-border text-foreground hover:bg-secondary flex items-center gap-1 active:scale-[0.98]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-success" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-muted-foreground" />
              <span>Copy list</span>
            </>
          )}
        </Button>
      </div>

      <p className="text-[11px] text-muted-foreground">
        When redirected to {dispensaryName}&apos;s website, add these items to your cart:
      </p>

      <ul className="divide-y divide-border/40 font-mono text-[11px] text-foreground pt-1">
        {lines.map((l) => (
          <li key={l.productId} className="py-1.5 flex items-center justify-between gap-2">
            <div>
              <span className="font-medium text-foreground">{l.productName}</span>
              {l.weightGrams ? (
                <span className="text-muted-foreground ml-1 font-sans text-[10px]">
                  ({l.weightGrams}g)
                </span>
              ) : null}
              {l.sku ? (
                <span className="text-muted-foreground ml-1.5 font-mono text-[10px]">
                  [{l.sku}]
                </span>
              ) : null}
            </div>
            <span className="font-semibold text-foreground shrink-0">
              &times; {l.quantity}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

