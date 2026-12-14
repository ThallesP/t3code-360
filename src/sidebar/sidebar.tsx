import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View, type NativeMethods } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "../components/icon/icon";
import { isActive } from "../entities/thread";
import { useThreads } from "../threads/threads-store";
import { colors } from "../theme/colors";
import { ScreenSizeModal } from "../settings/screen-size-modal";
import { ThreadRow } from "./thread-row";

export function Sidebar() {
  const { threads, settledCount, selectedId, projectOf, dispatch } = useThreads();
  const recent = threads.filter((thread) => !isActive(thread));
  const working = threads.filter(isActive);

  const insets = useSafeAreaInsets();
  const [isScreenSizeOpen, setIsScreenSizeOpen] = useState(false);
  const selectedRowRef = useRef<NativeMethods>(null);
  const handleSelect = useCallback((threadId: string) => dispatch({ type: "select", threadId }), [dispatch]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      selectedRowRef.current?.focus();
      return true;
    });
    return () => subscription.remove();
  }, []);

  function handleOpenScreenSize() {
    setIsScreenSizeOpen(true);
  }

  function handleCloseScreenSize() {
    setIsScreenSizeOpen(false);
  }

  return (
    <View style={[styles.sidebar, { width: SIDEBAR_WIDTH + insets.left, paddingTop: insets.top, paddingLeft: 6 + insets.left }]}>
      <View style={styles.header}>
        <Icon name="panel-left" size={16} color={colors.muted} />
        <Text style={styles.wordmark}>
          <Text style={styles.wordmarkStrong}>T3</Text> Code
        </Text>
      </View>
      <View style={styles.search}>
        <Icon name="search" size={15} color={colors.muted} />
        <Text style={styles.searchLabel}>Search</Text>
        <Icon name="list-filter" size={15} color={colors.subtle} />
        <Icon name="folder-plus" size={15} color={colors.subtle} />
        <Icon name="square-pen" size={15} color={colors.subtle} />
      </View>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {recent.map((thread) => (
          <ThreadRow key={thread.id} ref={thread.id === selectedId ? selectedRowRef : undefined} thread={thread} project={projectOf(thread)} isSelected={thread.id === selectedId} onSelect={handleSelect} />
        ))}
      </ScrollView>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Working</Text>
        <Text style={styles.sectionCount}>{working.length}</Text>
        <Icon name="chevron-right" size={13} color={colors.subtle} />
      </View>
      {working.map((thread) => (
        <ThreadRow key={thread.id} ref={thread.id === selectedId ? selectedRowRef : undefined} thread={thread} project={projectOf(thread)} isSelected={thread.id === selectedId} onSelect={handleSelect} />
      ))}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Settled</Text>
        <Text style={styles.sectionCount}>{settledCount}</Text>
        <Icon name="chevron-right" size={13} color={colors.subtle} />
      </View>
      <View style={styles.footer}>
        <Pressable onPress={handleOpenScreenSize} style={({ focused }) => [styles.footerButton, focused && styles.footerButtonFocused]}>
          <Icon name="settings" size={15} color={colors.subtle} />
        </Pressable>
        <Icon name="git-pull-request" size={15} color={colors.subtle} />
        <Icon name="chart-no-axes-column" size={15} color={colors.subtle} />
        <View style={styles.footerSpacer} />
        <Icon name="circle-arrow-up" size={16} color={colors.muted} />
      </View>
      <ScreenSizeModal visible={isScreenSizeOpen} onClose={handleCloseScreenSize} />
    </View>
  );
}

const SIDEBAR_WIDTH = 272;

const styles = StyleSheet.create({
  sidebar: { backgroundColor: colors.sidebar, borderRightWidth: 1, borderColor: colors.border, paddingHorizontal: 6, paddingBottom: 8 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, height: 44, paddingHorizontal: 8 },
  wordmark: { fontSize: 14, color: colors.foreground },
  wordmarkStrong: { fontWeight: "700" },
  search: { flexDirection: "row", alignItems: "center", gap: 10, height: 36, paddingHorizontal: 8, marginBottom: 6 },
  searchLabel: { flex: 1, fontSize: 13, color: colors.muted },
  list: { flex: 1 },
  listContent: { gap: 2, paddingBottom: 8 },
  section: { flexDirection: "row", alignItems: "center", gap: 6, height: 30, paddingHorizontal: 10 },
  sectionLabel: { flex: 1, fontSize: 12, color: colors.muted },
  sectionCount: { fontSize: 12, color: colors.subtle },
  footer: { flexDirection: "row", alignItems: "center", gap: 18, height: 32, paddingHorizontal: 10, marginTop: 4 },
  footerButton: { padding: 4, margin: -5, borderRadius: 6, borderWidth: 1, borderColor: "transparent" },
  footerButtonFocused: { borderColor: colors.focus, backgroundColor: colors.selected },
  footerSpacer: { flex: 1 },
});
