"use client";

import React, { useCallback, useState } from "react";

import type { MedicalCardRow } from "../../entities/medicalCard/model/types";
import { SkeletonRow } from "../../shared/ui/SkeletonRow/SkeletonRow";
import { VirtualList } from "../../shared/ui/VirtualList/VirtualList";
import { mockFetchMedicalCards } from "../../entities/medicalCard/api/mockFetchMedicalCards";
import styles from "./MedicalCardsWidget.module.css";

const TOTAL = 20000;
const ROW_HEIGHT = 36;

const INITIAL_COUNT = 200;
const CHUNK = 200;

export function MedicalCardsWidget() {
  const [visibleCount, setVisibleCount] = useState(() => Math.min(TOTAL, INITIAL_COUNT));

  const handleEndReached = useCallback(() => {
    setVisibleCount((prev) => {
      if (prev >= TOTAL) return prev;
      return Math.min(TOTAL, prev + CHUNK);
    });
  }, []);

  return (
    <div className={styles.screen}>
      <div className={styles.page}>
        <div className={styles.frame}>
          <div className={styles.card}>
            <div className={styles.inner}>
              <div className={styles.table}>
                <div className={styles.titleRow}>
                  <div className={styles.title}>Медкарты</div>
                </div>

                <div className={styles.header}>
                  <div className={styles.hCell}>Пациент</div>
                  <div className={styles.hCell}>Телефон</div>
                  <div className={styles.hCell}>Идентификатор записи</div>
                </div>

                <div className={styles.listArea}>
                  <VirtualList<MedicalCardRow>
                    totalCount={visibleCount}
                    itemHeight={ROW_HEIGHT}
                    overscan={8}
                    loadRange={mockFetchMedicalCards}
                    onEndReached={handleEndReached}
                    endReachedOffset={24} // чтобы подгружать заранее
                    renderSkeletonRow={() => <SkeletonRow height={ROW_HEIGHT} />}
                    renderRow={(_, item) => (
                      <div className={styles.row} style={{ height: ROW_HEIGHT }}>
                        <div className={styles.cell}>{item?.patient}</div>
                        <div className={styles.cell}>{item?.phone}</div>
                        <div className={`${styles.cell} ${styles.cellRight}`}>
                          {item?.recordId}
                        </div>
                      </div>
                    )}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>  
    </div>
  );
}
