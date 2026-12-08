// Re-encode a video as H.264 at a given width and bitrate, optionally trimmed.
// usage: swift tools/recompress.swift <in.mp4> <out.mp4> <width> <bitrate> [start] [end] [cropX cropY cropW cropH]  (crop in source pixels, top-left origin)
import AVFoundation
import CoreImage

let a = CommandLine.arguments
let src = URL(fileURLWithPath: a[1]), dst = URL(fileURLWithPath: a[2])
let outW = Int(a[3])!, bitrate = Int(a[4])!
let start = a.count > 5 ? Double(a[5])! : 0, end = a.count > 6 ? Double(a[6])! : -1
let crop: CGRect? = a.count > 10 ? CGRect(x: Double(a[7])!, y: Double(a[8])!, width: Double(a[9])!, height: Double(a[10])!) : nil
try? FileManager.default.removeItem(at: dst)

let asset = AVURLAsset(url: src)
let track = asset.tracks(withMediaType: .video)[0]
let size = track.naturalSize.applying(track.preferredTransform)
let fullW = abs(size.width), fullH = abs(size.height)
let inW = crop?.width ?? fullW, inH = crop?.height ?? fullH
var outH = Int((Double(outW) * Double(inH) / Double(inW)).rounded()); if outH % 2 == 1 { outH += 1 }
let dur = CMTimeGetSeconds(asset.duration)
let t1 = end > 0 ? min(end, dur) : dur
print("in \(Int(inW))x\(Int(inH)) \(String(format: "%.2f", dur))s -> \(outW)x\(outH) \(start)-\(t1)s")

let reader = try AVAssetReader(asset: asset)
reader.timeRange = CMTimeRange(start: CMTime(seconds: start, preferredTimescale: 600), end: CMTime(seconds: t1, preferredTimescale: 600))
let rout = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
reader.add(rout)

let writer = try AVAssetWriter(outputURL: dst, fileType: .mp4)
let win = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: outW, AVVideoHeightKey: outH,
  AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: "IEC_sRGB", AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
])
win.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: win, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: outW, kCVPixelBufferHeightKey as String: outH,
])
writer.add(win)
reader.startReading(); writer.startWriting(); writer.startSession(atSourceTime: .zero)
let ctx = CIContext()
let t0 = CMTime(seconds: start, preferredTimescale: 600)
var n = 0
while let sb = rout.copyNextSampleBuffer() {
  guard let pb = CMSampleBufferGetImageBuffer(sb) else { continue }
  let t = CMTimeSubtract(CMSampleBufferGetPresentationTimeStamp(sb), t0)
  var src = CIImage(cvPixelBuffer: pb)
  if let c = crop {   // CoreImage is bottom-left based
    let r = CGRect(x: c.minX, y: fullH - c.minY - c.height, width: c.width, height: c.height)
    src = src.cropped(to: r).transformed(by: CGAffineTransform(translationX: -r.minX, y: -r.minY))
  }
  let img = src.transformed(by: CGAffineTransform(scaleX: CGFloat(outW) / inW, y: CGFloat(outH) / inH))
  var out: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &out)
  ctx.render(img, to: out!)
  while !win.isReadyForMoreMediaData { usleep(2000) }
  adaptor.append(out!, withPresentationTime: t); n += 1
}
win.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()
print("wrote \(n) frames, status \(writer.status.rawValue)", writer.error ?? "")
