/**
 * 思念里程碑：离开天数、节点文案、装饰解锁条件
 */
(function (global) {
  const MILESTONE_DAYS = [7, 30, 365];

  const RB_Milestones = {
    MILESTONE_DAYS,

    getDaysSince(passedAt) {
      const start = new Date(passedAt);
      start.setHours(0, 0, 0, 0);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return Math.max(
        0,
        Math.floor((now - start) / (24 * 60 * 60 * 1000))
      );
    },

    /** @returns {{ key: string, title: string, message: string } | null} */
    getTriggeredMilestone(pet, seenMap) {
      const days = RB_Milestones.getDaysSince(pet.passedAt);
      const seen = seenMap[pet.id] || {};
      const queue = [
        {
          key: "d7",
          min: 7,
          title: "第七天",
          message: `一周了，${pet.name}送你一条星光项圈，愿好梦常伴。`,
        },
        {
          key: "d30",
          min: 30,
          title: "一个月了",
          message: `三十个日出日落，${pet.name}都知道。解锁了小玩具，去小窝看看吧。`,
        },
        {
          key: "y365",
          min: 365,
          title: "一年了",
          message: `${pet.name}在彩虹桥边为你留了一束小花环。思念会变成温柔的力量，你已经很棒了。`,
        },
      ];
      for (const item of queue) {
        if (days >= item.min && !seen[item.key]) {
          return { key: item.key, title: item.title, message: item.message };
        }
      }
      return null;
    },

    /** 下一个未达成或未记录的节点提示（仅文案） */
    nextMilestoneHint(pet) {
      const days = RB_Milestones.getDaysSince(pet.passedAt);
      if (days < 7) return `再走 ${7 - days} 天，会解锁「星光项圈」纪念装饰。`;
      if (days < 30) return `再走 ${30 - days} 天，会解锁「云朵小玩具」。`;
      if (days < 365) return `再走 ${365 - days} 天，会解锁「彩虹花环」。`;
      return "你已经陪思念走了很远，Ta 一定知道的。";
    },

    markSeen(petId, key) {
      const map = RBStorage.getMilestonesSeen();
      map[petId] = map[petId] || {};
      map[petId][key] = true;
      RBStorage.saveMilestonesSeen(map);
    },

    syncDecorUnlocks(pet) {
      const days = RB_Milestones.getDaysSince(pet.passedAt);
      const dec = { ...pet.decorations };
      if (days >= 7) dec.collar = true;
      if (days >= 30) dec.toy = true;
      if (days >= 365) dec.wreath = true;
      return { ...pet, decorations: dec };
    },
  };

  global.RB_Milestones = RB_Milestones;
})(typeof window !== "undefined" ? window : globalThis);
