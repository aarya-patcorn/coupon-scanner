import { useState, useCallback } from 'react';
import { gsApi } from '@/lib/api';
import { toast } from 'sonner';

export interface CouponRecord {
  Serial_No: string;
  Status: string;
}

export interface SheetStats {
  total: number;
  unused: number;
  used: number;
}

export function useGoogleSheet() {
  const [records, setRecords] = useState<CouponRecord[]>([]);
  const [stats, setStats] = useState<SheetStats>({ total: 0, unused: 0, used: 0 });
  const [loading, setLoading] = useState(false);

  const checkCode = useCallback(async (code: string) => {
    return gsApi({ action: 'check', code });
  }, []);

  const markCode = useCallback(async (code: string) => {
    return gsApi({ action: 'mark', code });
  }, []);

  const addCoupons = useCallback(async (codes: string[]) => {
    return gsApi({ action: 'add', codes: JSON.stringify(codes) });
  }, []);

  const listAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await gsApi({ action: 'list' });
      const rows: CouponRecord[] = data.rows || [];
      setRecords(rows);
      const unused = rows.filter((r: CouponRecord) => r.Status === 'UNUSED').length;
      const used = rows.filter((r: CouponRecord) => r.Status === 'USED').length;
      setStats({ total: rows.length, unused, used });
      return rows;
    } catch (err: any) {
      toast.error(err.message || 'Failed to load records');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    records,
    stats,
    loading,
    checkCode,
    markCode,
    addCoupons,
    listAll,
  };
}
