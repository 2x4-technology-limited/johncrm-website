export default function BrowserPreviews({ back, front }: { back: string; front: string }) {
  return (
    <div className="browser-previews" aria-hidden="true">
      <span><img src={back} loading="lazy" alt="" /></span>
      <span><img src={front} loading="lazy" alt="" /></span>
    </div>
  );
}
