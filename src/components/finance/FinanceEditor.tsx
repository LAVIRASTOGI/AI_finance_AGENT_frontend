import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Check, Trash2 } from 'lucide-react-native';
import { expenseCategories, incomeCategories } from '../../constants/finance';
import type { Api } from '../../services/api';
import { style } from '../../theme';
import type { Editor } from '../../types/editor';
import type { Goal, Holding, Period } from '../../types/finance';
import { parseDate } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import { label } from '../../utils/labels';
import { parseMoney } from '../../utils/money';
import { Button, Chips, Field, Notice, Sheet } from '../ui';
import { getEditorFields } from './editorFields';

export function FinanceEditor({ api, editor, period, investments, goals, onClose, onSaved }: { api: Api; editor: Editor; period: Period; investments?: Holding[]; goals?: Goal[]; onClose: () => void; onSaved: (message: string) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const inFlight = useRef(false);
  const spec = getEditorFields(editor, period, investments, goals, values.type ?? (editor.kind === 'transaction' ? editor.record?.type : undefined));
  const removable = (editor.kind === 'transaction' || editor.kind === 'budget') && !!editor.record;

  function update(key: string, value: string) {
    setValues(previous => ({ ...previous, [key]: value, ...(editor.kind === 'transaction' && key === 'type' ? { category: value === 'income' ? incomeCategories[0] : expenseCategories[0] } : {}) }));
    setError('');
  }

  async function commit(remove = false) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      if (remove) {
        if (editor.kind === 'transaction' && editor.record) await api.deleteTransaction(editor.record._id);
        if (editor.kind === 'budget' && editor.record) await api.deleteBudget(editor.record._id);
        onSaved(editor.kind === 'budget' ? 'Budget deleted' : 'Transaction deleted');
        return;
      }
      const fields: Record<string, string | number | null> = {};
      for (const field of spec.fields) {
        const value = (values[field.key] ?? field.initial ?? '').trim();
        if (!value) {
          if (field.required) throw new Error(`Enter ${field.label.toLowerCase()}.`);
          if (field.clear && field.key in values) fields[field.key] = field.kind === 'date' ? null : '';
          continue;
        }
        // Preserve the exact server timestamp on edits when the date field was untouched.
        if (field.kind === 'date' && 'record' in editor && editor.record && !(field.key in values)) continue;
        if (field.key === 'currentValue' && !(field.key in values)) continue;
        fields[field.key] = field.kind === 'decimal' ? parseMoney(value, field.zero) : field.kind === 'date' ? parseDate(value) : value;
      }
      switch (editor.kind) {
        case 'transaction': await api.saveTransaction(fields, editor.record?._id); break;
        case 'budget': await api.saveBudget({ ...period, category: editor.record?.category ?? fields.category, limit: fields.limit }); break;
        case 'investment': await api.saveInvestment(fields, editor.record?._id); break;
        case 'goal': await api.saveGoal(fields, editor.record?._id); break;
        case 'investment-entry': await api.recordInvestment(editor.id, fields); break;
        case 'goal-entry': await api.contributeToGoal(editor.id, fields); break;
      }
      onSaved(editor.kind.endsWith('-entry') ? 'Activity recorded' : 'Changes saved');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <Sheet title={spec.title} onClose={onClose} busy={busy} footer={spec.blocked ? undefined : <View style={{ gap: 8 }}>
    {!!error && <Notice text={error} />}
    {confirm ? <>
      <Text style={style.body}>Permanently delete this {editor.kind === 'budget' ? 'budget' : 'transaction'}?</Text>
      <Button label="Confirm deletion" variant="danger" busy={busy} onPress={() => void commit(true)} />
      <Button label="Cancel" variant="secondary" disabled={busy} onPress={() => { setConfirm(false); setError(''); }} />
    </> : <>
      <Button label="Save" icon={Check} onPress={() => void commit()} busy={busy} />
      {removable && <Button label={editor.kind === 'budget' ? 'Delete budget' : 'Delete transaction'} variant="danger" icon={Trash2} compact disabled={busy} onPress={() => { setConfirm(true); setError(''); }} />}
    </>}
  </View>}>
    {spec.detail && <Text style={style.caption}>{spec.detail}</Text>}
    {spec.blocked ? <Notice text={spec.blocked} /> : spec.fields.map(field => {
      const value = values[field.key] ?? field.initial ?? '';
      if (field.options) return <View key={field.key} style={{ gap: 8 }}>
        <Text style={style.h3}>{field.label}</Text>
        <Chips selected={value} items={field.options.map(option => typeof option === 'string' ? { value: option, label: label(option) } : option)} onSelect={next => update(field.key, next)} />
      </View>;
      return <Field key={field.key} label={field.label} value={value} onChangeText={next => update(field.key, next)} editable={!busy}
        placeholder={field.kind === 'date' ? 'YYYY-MM-DD' : field.kind === 'decimal' ? '0.00' : undefined}
        keyboardType={field.kind === 'decimal' ? 'decimal-pad' : 'default'} maxLength={field.kind === 'date' ? 10 : 500} multiline={field.kind === 'notes'} />;
    })}
  </Sheet>;
}
