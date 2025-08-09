import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { POST_TYPES } from "@/lib/types";
import { Button } from "@/components/ui/button"; // Import Button
import { ArrowLeft } from "lucide-react"; // Import ArrowLeft icon
import Link from "next/link"; // Import Link

export default function PostTypesPage() {
  return (
    <TooltipProvider>
      <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/" passHref>
            <Button variant="ghost" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-headline font-bold text-foreground">
            Content Post Types Explained
          </h1>
          <p className="text-muted-foreground mt-2 text-lg sm:text-xl">
            Understand the different categories and sub-types for your content plan. Hover over a type or sub-category for more details.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {POST_TYPES.filter(type => type.id !== 'none').map((postType) => (
            <Card key={postType.id}>
              <CardHeader>
                <Tooltip delayDuration={200}>
                  <TooltipTrigger asChild>
                    <CardTitle className="font-headline text-xl cursor-help">
                      {postType.name}
                    </CardTitle>
                  </TooltipTrigger>
                  {postType.description && (
                    <TooltipContent>
                      <p>{postType.description}</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </CardHeader>
              <CardContent>
                {postType.subTypes && postType.subTypes.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Sub-Categories:</p>
                    <div className="flex flex-wrap gap-2">
                      {postType.subTypes.map((subType) => (
                        <Tooltip key={subType.id} delayDuration={200}>
                          <TooltipTrigger asChild>
                            <Badge variant="secondary" className="cursor-help">
                              {subType.name}
                            </Badge>
                          </TooltipTrigger>
                          {subType.description && (
                            <TooltipContent>
                              <p>{subType.description}</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No specific sub-categories for this type.</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}
