import { describe, expect, it } from "vitest";
import { findWeakestTopic, quizTitle } from "../constants";

const topic = (name: string, correctCount: number, totalAttempts: number) => ({
  topic: name,
  correctCount,
  totalAttempts,
  accuracy: totalAttempts > 0 ? correctCount / totalAttempts : 0,
});

describe("findWeakestTopic", () => {
  it("정답률이 가장 낮은 토픽을 고른다", () => {
    expect(findWeakestTopic([topic("OS", 6, 7), topic("NETWORK", 3, 7), topic("DB", 5, 7)])?.topic).toBe("NETWORK");
  });

  it("세 번 미만으로 푼 토픽은 추천하지 않는다", () => {
    expect(findWeakestTopic([topic("OS", 0, 2), topic("DB", 4, 5)])?.topic).toBe("DB");
  });

  it("모두 맞혔거나 기록이 없으면 추천하지 않는다", () => {
    expect(findWeakestTopic([topic("OS", 5, 5)])).toBeNull();
    expect(findWeakestTopic([])).toBeNull();
  });
});

describe("quizTitle", () => {
  it("토픽 두 개까지 이름에 쓰고 나머지는 개수로 줄인다", () => {
    expect(quizTitle(["OS"])).toBe("운영체제");
    expect(quizTitle(["OS", "DB", "JAVA"])).toBe("운영체제 · 데이터베이스 외 1개");
  });
});
