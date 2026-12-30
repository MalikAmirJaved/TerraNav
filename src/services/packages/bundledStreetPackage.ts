import { Asset } from 'expo-asset';

import { toMbtilesUrl } from '../map/streetStyle';

export type BundledStreetPackage = {
  regionId: string;
  name: string;
  localUri: string;
  mbtilesUrl: string;
};

export async function loadBundledStreetPackage(): Promise<BundledStreetPackage> {
  const asset = Asset.fromModule(
    require('../../../assets/packages/islamabad-streets.mbtiles'),
  );
  await asset.downloadAsync();

  if (!asset.localUri) {
    throw new Error('The bundled street package could not be opened.');
  }

  return {
    regionId: 'pk-islamabad-spike',
    name: 'Islamabad area',
    localUri: asset.localUri,
    mbtilesUrl: toMbtilesUrl(asset.localUri),
  };
}
