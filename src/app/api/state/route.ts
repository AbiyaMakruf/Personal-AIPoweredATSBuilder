import { NextRequest, NextResponse } from "next/server";
import {
  exportFullBackup,
  getMasterProfile,
  getStoredApiKey,
  importFullBackup,
  listJobApplications,
  listTailoredResumes,
  saveMasterProfile,
  setStoredApiKey,
} from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || "default";

    const masterProfile = await getMasterProfile(userId);
    const [tailoredResumes, applications, storedKey] = await Promise.all([
      listTailoredResumes(userId),
      listJobApplications(userId),
      getStoredApiKey(userId),
    ]);

    return NextResponse.json({
      user,
      masterProfile,
      tailoredResumes,
      applications,
      hasServerApiKey: Boolean(storedKey && storedKey.length > 5),
      maskedServerApiKey:
        storedKey && storedKey.length > 8
          ? `${storedKey.slice(0, 4)}...${storedKey.slice(-4)}`
          : "",
    });
  } catch (err) {
    console.error("Error loading app state:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load state" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || "default";
    const body = await req.json();

    if (body.type === "masterProfile") {
      const updated = await saveMasterProfile(body.masterProfile, userId);
      return NextResponse.json({ masterProfile: updated });
    }

    if (body.type === "apiKey") {
      await setStoredApiKey(body.apiKey || "", userId);
      const storedKey = await getStoredApiKey(userId);
      return NextResponse.json({
        hasServerApiKey: Boolean(storedKey && storedKey.length > 5),
        maskedServerApiKey:
          storedKey && storedKey.length > 8
            ? `${storedKey.slice(0, 4)}...${storedKey.slice(-4)}`
            : "",
      });
    }

    if (body.type === "importBackup") {
      await importFullBackup(body.payload, userId);
      const [masterProfile, tailoredResumes, applications] = await Promise.all([
        getMasterProfile(userId),
        listTailoredResumes(userId),
        listJobApplications(userId),
      ]);
      return NextResponse.json({
        masterProfile,
        tailoredResumes,
        applications,
      });
    }

    if (body.type === "exportBackup") {
      const backup = await exportFullBackup(userId);
      return NextResponse.json(backup);
    }

    return NextResponse.json({ error: "Invalid action type" }, { status: 400 });
  } catch (err) {
    console.error("Error updating state:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update state" },
      { status: 500 }
    );
  }
}
