import JapaneseHome from "../jp/page";
import JapaneseLayout from "../jp/layout";

export { metadata } from "../jp/layout";

export default function Home() {
  return (
    <JapaneseLayout modal={null}>
      <JapaneseHome />
    </JapaneseLayout>
  );
}
