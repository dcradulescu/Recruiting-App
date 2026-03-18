
export const compressImage = async (file: File, maxSizeMB: number = 0.9): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        let quality = 0.7;
        const MAX_DIMENSION = 1024;

        // Initial Resize Logic
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
           if (width > height) {
             height = Math.round((height * MAX_DIMENSION) / width);
             width = MAX_DIMENSION;
           } else {
             width = Math.round((width * MAX_DIMENSION) / height);
             height = MAX_DIMENSION;
           }
        }

        const attemptCompression = (w: number, h: number, q: number, iteration: number) => {
           const canvas = document.createElement('canvas');
           canvas.width = w;
           canvas.height = h;
           const ctx = canvas.getContext('2d');
           if (!ctx) {
             resolve(event.target?.result as string);
             return;
           }
           ctx.drawImage(img, 0, 0, w, h);
           
           const base64 = canvas.toDataURL('image/jpeg', q);
           
           // Check size (Base64 string length roughly represents size)
           // 1MB ~= 1,333,333 chars
           const targetLength = maxSizeMB * 1024 * 1024 * 1.33;
           
           if (base64.length < targetLength || iteration > 3) {
             resolve(base64);
           } else {
             // Recursive reduction: Reduce dimension by 20% and quality by 10%
             attemptCompression(w * 0.8, h * 0.8, q * 0.9, iteration + 1);
           }
        };

        attemptCompression(width, height, quality, 0);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};
