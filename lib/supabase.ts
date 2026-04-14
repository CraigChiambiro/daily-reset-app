import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://myyqgrzftmhekzborpsi.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im15eXFncnpmdG1oZWt6Ym9ycHNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NDg2MjEsImV4cCI6MjA5MTQyNDYyMX0.cRzoYZcsh-XCOV5UYoRHxdzmU_Ab5THafOw3ef_s59I"
);
