import * as React from "react";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { OnePageDoc } from "@/types/only1page";

import { chooseScale } from "@/lib/pdf/layout";

export function OnePagePdf({
  onepage,
  origin,
}: {
  onepage: OnePageDoc;
  origin: string;
}) {
  const scale = chooseScale(onepage);
  const styles = StyleSheet.create({
    page: {
      paddingTop: 28 * scale,
      paddingBottom: 28 * scale,
      paddingHorizontal: 28 * scale,
      fontSize: 9 * scale,
      lineHeight: 1.2,
      fontFamily: "Helvetica",
    },
    header: {
      marginBottom: 10 * scale,
    },
    title: {
      fontSize: 11 * scale,
      fontWeight: 700,
    },
    meta: {
      fontSize: 8 * scale,
      color: "#666666",
      marginTop: 2 * scale,
    },
    section: {
      marginTop: 8 * scale,
    },
    sectionTitle: {
      fontSize: 8 * scale,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: 0.6 * scale,
      color: "#444444",
      marginBottom: 3 * scale,
    },
    bulletRow: {
      flexDirection: "row",
      marginBottom: 2 * scale,
    },
    bullet: {
      width: 10 * scale,
    },
    claim: {
      flex: 1,
    },
    marker: {
      fontSize: 7 * scale,
      color: "#666666",
    },
    linkMarker: {
      fontSize: 7 * scale,
      color: "#1D4ED8",
      textDecoration: "underline",
    },
  });

  return (
    <Document title="only1page">
      <Page size="A4" style={styles.page} wrap={false}>
        <View style={styles.header}>
          <Text style={styles.title}>only1page.app</Text>
          <Text style={styles.meta}>
            doc: {onepage.doc_id} · profession: {onepage.profession} · one page only
          </Text>
        </View>

        {onepage.sections.map((s) => (
          <View key={s.section_id} style={styles.section}>
            <Text style={styles.sectionTitle}>{s.title}</Text>
            {s.claims.map((c, idx) => (
              <View key={c.claim_id} style={styles.bulletRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.claim}>
                  {c.rendered_text} <Text style={styles.marker}>[{idx + 1}]</Text>
                </Text>
              </View>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}

