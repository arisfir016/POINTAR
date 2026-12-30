"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function RubricDialog() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            Lihat rubrik
          </Button>
        }
      />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Rubrik penilaian jawaban</DialogTitle>
          <DialogDescription>
            Skor latihan berdasarkan jawabanmu. Ini bukan nilai akademik.
          </DialogDescription>
        </DialogHeader>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 font-semibold">Kriteria</th>
              <th className="py-2 font-semibold">Bobot</th>
              <th className="py-2 font-semibold">Sumber nilai</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border">
              <td className="py-2">Cakupan poin kunci</td>
              <td className="py-2">50</td>
              <td className="py-2">covered 1, partial 0,5, missing 0</td>
            </tr>
            <tr className="border-b border-border">
              <td className="py-2">Ketepatan</td>
              <td className="py-2">25</td>
              <td className="py-2">accuracy 0 sampai 4</td>
            </tr>
            <tr className="border-b border-border">
              <td className="py-2">Kejelasan dengan bahasa sendiri</td>
              <td className="py-2">15</td>
              <td className="py-2">clarity 0 sampai 4</td>
            </tr>
            <tr>
              <td className="py-2">Alasan atau contoh</td>
              <td className="py-2">10</td>
              <td className="py-2">reasoning 0 sampai 4</td>
            </tr>
          </tbody>
        </table>
        <p className="text-xs text-muted-foreground">
          Jawaban yang hampir sama dengan teks asli dibatasi kejelasannya.
        </p>
      </DialogContent>
    </Dialog>
  );
}
