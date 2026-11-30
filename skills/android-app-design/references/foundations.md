# 可复用的局部交互

在已启用 Jetpack Compose、Foundation、Animation 与 Material 3 的 Android 模块中使用。示例各自可独立接入；迁移到项目的 package 后，替换静态内容和持久化接口。

| 案例 | 适用条件 | Kotlin |
| --- | --- | --- |
| 层叠卡片 | 短书单或专辑精选露出相邻项，大集合改用列表。 | [CoverStack](../assets/foundations/CoverStack.kt) |
| 收藏反馈 | 回馈收藏状态，与业务层的失败回滚结合。 | [FavoriteArticle](../assets/foundations/FavoriteArticle.kt) |
| 分段切换 | 同一任务下切换互斥范围，保留内容区几何位置。 | [ReadingPeriodTabs](../assets/foundations/ReadingPeriodTabs.kt) |
| 就地展开 | 详情属于当前条目时保持父子关系和滚动位置。 | [ItineraryDetails](../assets/foundations/ItineraryDetails.kt) |
| 可撤销移除 | 先保留恢复所需数据，然后确认移除并提供撤销。 | [RemoveTaskWithUndo](../assets/foundations/RemoveTaskWithUndo.kt) |
| 底部筛选 | 临时条件可用单选后收起；多选筛选应另设提交时机。 | [DestinationFilter](../assets/foundations/DestinationFilter.kt) |

六种模式都可在[基础动效图鉴](https://forxd.github.io/android-app-design/interactions/)体验。影视、播客、阅读的具体行为以各自的场景说明为准。
