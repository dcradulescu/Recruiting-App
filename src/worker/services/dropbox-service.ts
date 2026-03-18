// src/worker/services/dropbox-service.ts

export interface Env {
  DROPBOX_ACCESS_TOKEN?: string;
}

export interface DropboxUploadResult {
  name: string;
  path_lower: string;
  id: string;
  url: string;
}

/**
 * Upload a file to Dropbox
 */
export async function uploadToDropbox(
  env: Env,
  fileContent: ArrayBuffer | Uint8Array,
  fileName: string,
  folderPath: string = '/CaregiverApplications'
): Promise<DropboxUploadResult> {
  if (!env.DROPBOX_ACCESS_TOKEN) {
    throw new Error('Dropbox access token not configured');
  }

  const dropboxPath = `${folderPath}/${fileName}`;
  
  // Upload file to Dropbox
  const uploadResponse = await fetch('https://content.dropboxapi.com/2/files/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.DROPBOX_ACCESS_TOKEN}`,
      'Content-Type': 'application/octet-stream',
      'Dropbox-API-Arg': JSON.stringify({
        path: dropboxPath,
        mode: 'add',
        autorename: true,
        mute: false
      })
    },
    body: fileContent
  });

  if (!uploadResponse.ok) {
    const error = await uploadResponse.text();
    throw new Error(`Dropbox upload failed: ${error}`);
  }

  const uploadResult = await uploadResponse.json() as any;
  
  // Create a shared link for the file
  const sharedLinkResponse = await fetch('https://api.dropboxapi.com/2/sharing/create_shared_link_with_settings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.DROPBOX_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      path: uploadResult.path_lower,
      settings: {
        requested_visibility: 'public'
      }
    })
  });

  let sharedUrl = '';
  if (sharedLinkResponse.ok) {
    const sharedLinkResult = await sharedLinkResponse.json() as any;
    // Convert Dropbox sharing URL to direct download URL
    sharedUrl = sharedLinkResult.url.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace('?dl=0', '');
  } else {
    // If shared link creation fails (maybe it already exists), try to get existing links
    const listLinksResponse = await fetch('https://api.dropboxapi.com/2/sharing/list_shared_links', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.DROPBOX_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        path: uploadResult.path_lower
      })
    });

    if (listLinksResponse.ok) {
      const listResult = await listLinksResponse.json() as any;
      if (listResult.links && listResult.links.length > 0) {
        sharedUrl = listResult.links[0].url.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace('?dl=0', '');
      }
    }
  }

  return {
    name: uploadResult.name,
    path_lower: uploadResult.path_lower,
    id: uploadResult.id,
    url: sharedUrl || uploadResult.path_lower
  };
}

/**
 * Download a file from a URL and upload to Dropbox
 */
export async function downloadAndUploadToDropbox(
  env: Env,
  fileUrl: string,
  fileName: string,
  folderPath: string = '/CaregiverApplications'
): Promise<DropboxUploadResult> {
  // Download the file
  const response = await fetch(fileUrl);
  if (!response.ok) {
    throw new Error(`Failed to download file from ${fileUrl}`);
  }

  const fileContent = await response.arrayBuffer();
  
  // Upload to Dropbox
  return uploadToDropbox(env, fileContent, fileName, folderPath);
}

/**
 * Upload text content to Dropbox
 */
export async function uploadTextToDropbox(
  env: Env,
  textContent: string,
  fileName: string,
  folderPath: string = '/CaregiverApplications'
): Promise<DropboxUploadResult> {
  const encoder = new TextEncoder();
  const fileContent = encoder.encode(textContent);
  
  return uploadToDropbox(env, fileContent, fileName, folderPath);
}
