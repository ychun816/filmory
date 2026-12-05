/**
 * 將 master 文字的內容複製到下一個兄弟元素，供文字光影效果使用。
 *
 * 使用方式：
 * 1. 原始文字設定 className="text-shine master"。
 * 2. 在原始文字後方放置一個複製用的元素，並設定 className="shine-text clone"。
 * 3. 呼叫 groupShineText()，將原始文字內容複製到 clone 元素。
 * 4. 分別透過 CSS 設定 master 與 clone 的樣式，製作文字光影效果。
 *
 * HTML 範例：
 * <div class="shine-text-group">
 *   <span class="shine-text master">FILMORY</span>
 *   <span class="shine-text clone"></span>
 * </div>
 *
 * 注意事項：
 * - master 與 clone 必須是相鄰的兄弟元素，clone 必須緊接在 master 後方。
 * - 每組 master 都需要對應一個 clone。
 * - 請在 HTML 元素載入後呼叫此函式。
 */

export function groupShineText() {
  const shineTexts = document.querySelectorAll<HTMLElement>(".text-shine.master"); // Node List
  const shineClones = Array.from(shineTexts).map((shineText) => shineText.nextElementSibling);
  const shineTextContents = Array.from(shineTexts).map((shineText) => shineText.innerText);

  shineClones.forEach((clone, index) => {
    if (clone) {
      clone.textContent = shineTextContents[index];
    }
  });
}
