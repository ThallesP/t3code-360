import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import type { Question } from "../entities/thread";
import type { UserInputAnswers } from "../t3/commands";
import { colors } from "../theme/colors";

export type QuestionCardProps = {
  requestId: string;
  questions: Question[];
  isPending: boolean;
  onAnswer: (requestId: string, answers: UserInputAnswers) => void;
};

function toggled(values: string[], value: string) {
  return values.includes(value) ? values.filter((picked) => picked !== value) : [...values, value];
}

function answersOf(questions: Question[], selections: Record<string, string[]>): UserInputAnswers {
  return Object.fromEntries(questions.map((question) => [question.id, question.isMultiSelect ? selections[question.id] : selections[question.id][0]]));
}

export const QuestionCard = memo(function QuestionCard({ requestId, questions, isPending, onAnswer }: QuestionCardProps) {
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const isSingleChoice = questions.length === 1 && !questions[0].isMultiSelect;
  const isComplete = questions.every((question) => (selections[question.id] ?? []).length > 0);

  function handlePick(question: Question, value: string) {
    if (isSingleChoice) {
      onAnswer(requestId, { [question.id]: value });
      return;
    }
    const current = selections[question.id] ?? [];
    const next = question.isMultiSelect ? toggled(current, value) : [value];
    setSelections({ ...selections, [question.id]: next });
  }

  return (
    <View style={[styles.card, isPending && styles.pending]}>
      {questions.map((question, questionIndex) => (
        <View key={question.id} style={styles.question}>
          <View style={styles.headerRow}>
            <Icon name="circle-help" size={15} color={isPending ? colors.focus : colors.subtle} />
            <Text style={styles.headerText}>{question.header}</Text>
          </View>
          <Text style={styles.text}>{question.text}</Text>
          {isPending ? (
            <View style={styles.options}>
              {question.options.map((option, optionIndex) => {
                const isPicked = (selections[question.id] ?? []).includes(option.value);
                return (
                  <Pressable key={option.value} hasTVPreferredFocus={questionIndex === 0 && optionIndex === 0} onPress={() => handlePick(question, option.value)} style={({ focused }) => [styles.option, isPicked && styles.picked, focused && styles.focused]}>
                    {isPicked ? <Icon name="check" size={13} color={colors.foreground} /> : null}
                    <Text style={styles.optionLabel}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
      ))}
      {isPending && !isSingleChoice ? (
        <Pressable disabled={!isComplete} onPress={() => onAnswer(requestId, answersOf(questions, selections))} style={({ focused }) => [styles.submit, isComplete && styles.submitReady, focused && styles.focused]}>
          <Text style={[styles.submitLabel, isComplete && styles.submitLabelReady]}>Submit answers</Text>
        </Pressable>
      ) : null}
      {isPending ? null : <Text style={styles.answered}>Answered</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  card: { gap: 14, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  pending: { borderColor: colors.focus },
  question: { gap: 8 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerText: { fontSize: 12, fontWeight: "600", color: colors.muted },
  text: { fontSize: 14, lineHeight: 20, color: colors.foreground },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, height: 30, borderRadius: 8, backgroundColor: colors.raised, borderWidth: 1.5, borderColor: "transparent" },
  picked: { backgroundColor: colors.selected, borderColor: colors.borderStrong },
  focused: { borderColor: colors.focus },
  optionLabel: { fontSize: 12, color: colors.foreground },
  submit: { alignSelf: "flex-start", paddingHorizontal: 14, height: 30, borderRadius: 8, justifyContent: "center", backgroundColor: colors.raised, borderWidth: 1.5, borderColor: "transparent" },
  submitReady: { backgroundColor: colors.foreground },
  submitLabel: { fontSize: 12, fontWeight: "600", color: colors.subtle },
  submitLabelReady: { color: "#000000" },
  answered: { fontSize: 12, color: colors.subtle },
});
