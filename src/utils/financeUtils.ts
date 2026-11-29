export const fmtMoney = (n: number) => n.toLocaleString('ru-RU') + ' ₽';

export const exportCSV = (entries: any[]) => {
  const header = 'Дата,Тип,Сумма,Источник,Категория\n';
  const rows = entries.map((e: any) => {
    const date = e.date.split('-').reverse().join('.'); // DD.MM.YYYY
    const type = e.type === 'income' ? 'доход' : 'расход';
    const source = `"${(e.source || '').replace(/"/g, '""')}"`;
    const category = `"${(e.category || '').replace(/"/g, '""')}"`;
    return [date, type, e.amount, source, category].join(',');
  }).join('\n');

  const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finance-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
